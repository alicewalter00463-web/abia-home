-- AbiaHome Stage 1: profiles, roles, and admin authorization foundation
-- REVIEW/DEPLOYMENT NOTE:
-- This migration is intentionally committed for review only. It has NOT been
-- applied to the connected Supabase project.
-- Bootstrap the first administrator manually after deployment using the
-- documented SQL Editor statement and a verified auth.users UUID.

begin;

do $$ begin
  create type public.app_role as enum ('seeker', 'landlord', 'agent', 'seller', 'admin');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  city text,
  bio text,
  company_name text,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  granted_by uuid references auth.users(id) on delete set null,
  constraint user_roles_user_role_unique unique (user_id, role)
);

create index if not exists user_roles_user_id_idx on public.user_roles(user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = _user_id and ur.role = _role
  );
$$;

create or replace function public.is_suspended(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select p.is_suspended from public.profiles p where p.id = _user_id
  ), false);
$$;

-- Admin checks always use the authenticated caller. Do not accept an arbitrary
-- user UUID here: otherwise an authenticated user could probe another account.
create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $ 
  select auth.uid() is not null
    and public.has_role(auth.uid(), 'admin'::public.app_role)
    and not public.is_suspended(auth.uid());
$;


-- Safe current-user helpers for row-level security. Unlike the lower-level
-- parameterized helpers, these cannot be used to inspect another account.
create or replace function public.current_user_has_role(_role public.app_role)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $ 
  select auth.uid() is not null
    and exists (select 1 from public.user_roles ur
                where ur.user_id = auth.uid() and ur.role = _role);
$;

create or replace function public.current_user_is_suspended()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $ 
  select coalesce((select p.is_suspended from public.profiles p
                   where p.id = auth.uid()), false);
$;

-- New accounts always receive a profile and the seeker role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'seeker'::public.app_role)
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_abiahome on auth.users;
create trigger on_auth_user_created_abiahome
after insert on auth.users
for each row execute function public.handle_new_user();

-- Users may add only non-admin marketplace roles to themselves.
create or replace function public.request_marketplace_role(_role public.app_role)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  _uid uuid := auth.uid();
begin
  if _uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if _role not in (
    'seeker'::public.app_role,
    'landlord'::public.app_role,
    'agent'::public.app_role,
    'seller'::public.app_role
  ) then
    raise exception 'This role cannot be self-assigned' using errcode = '42501';
  end if;

  if public.is_suspended(_uid) then
    raise exception 'This account is suspended' using errcode = '42501';
  end if;

  insert into public.user_roles (user_id, role)
  values (_uid, _role)
  on conflict (user_id, role) do nothing;
end;
$$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_active_admin());

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin"
on public.profiles for update to authenticated
using (id = auth.uid() or public.is_active_admin())
with check (id = auth.uid() or public.is_active_admin());

drop policy if exists "user_roles_select_self_or_admin" on public.user_roles;
create policy "user_roles_select_self_or_admin"
on public.user_roles for select to authenticated
using (user_id = auth.uid() or public.is_active_admin());

-- No direct role writes from client sessions. Role assignment is through the
-- restricted RPC above or trusted SQL/admin workflows added in a later stage.
revoke insert, update, delete on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

-- Prevent users from changing their own suspension flag or privileged columns.
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_url, city, bio, company_name)
on public.profiles to authenticated;
grant select on public.profiles to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
revoke all on function public.is_suspended(uuid) from public, anon, authenticated;
revoke all on function public.is_active_admin() from public, anon;
revoke all on function public.request_marketplace_role(public.app_role) from public, anon;
-- Only the no-argument admin predicate is callable by signed-in users. It
-- evaluates auth.uid() internally and cannot be used to inspect other users.
grant execute on function public.is_active_admin() to authenticated;
grant execute on function public.current_user_has_role(public.app_role) to authenticated;
grant execute on function public.current_user_is_suspended() to authenticated;
revoke all on function public.current_user_has_role(public.app_role) from public, anon;
revoke all on function public.current_user_is_suspended() from public, anon;
grant execute on function public.request_marketplace_role(public.app_role) to authenticated;

commit;

-- FIRST ADMIN BOOTSTRAP (run separately in Supabase SQL Editor as postgres):
-- 1. Create/sign up the owner's account and confirm its auth.users UUID.
-- 2. Replace the placeholder below with that exact UUID, then run:
-- insert into public.user_roles (user_id, role)
-- values ('REPLACE-WITH-VERIFIED-AUTH-USER-UUID'::uuid, 'admin')
-- on conflict (user_id, role) do nothing;
-- Never expose a service-role key or allow a user to self-assign admin.
