-- AbiaHome Stage 2: audited administrator controls
-- REVIEW ONLY: do not apply until Stage 1 has been reviewed and approved.
-- All privileged mutations are exposed only through SECURITY DEFINER RPCs
-- which derive the acting administrator from auth.uid().

begin;

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  target_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('role_granted','role_revoked','account_suspended','account_unsuspended')),
  role_changed public.app_role,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists moderation_actions_target_created_idx
  on public.moderation_actions(target_user_id, created_at desc);
create index if not exists moderation_actions_actor_created_idx
  on public.moderation_actions(actor_user_id, created_at desc);

alter table public.moderation_actions enable row level security;

drop policy if exists "moderation_actions_admin_read" on public.moderation_actions;
create policy "moderation_actions_admin_read"
on public.moderation_actions for select to authenticated
using (public.is_active_admin());

revoke all on public.moderation_actions from anon, authenticated;
grant select on public.moderation_actions to authenticated;

create or replace function public.admin_set_user_role(
  _target_user_id uuid,
  _role public.app_role,
  _enabled boolean,
  _reason text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  _actor uuid := auth.uid();
  _active_admin_count integer;
begin
  if _actor is null or not public.is_active_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if _target_user_id is null then
    raise exception 'Target user is required';
  end if;
  if _role is null then
    raise exception 'Role is required';
  end if;
  if _role = 'seeker'::public.app_role and not _enabled then
    raise exception 'The base seeker role cannot be removed';
  end if;
  if _role = 'admin'::public.app_role and _target_user_id = _actor and not _enabled then
    raise exception 'You cannot remove your own administrator role' using errcode = '42501';
  end if;

  -- Serialize privileged role/suspension operations to protect the last admin.
  perform pg_advisory_xact_lock(hashtext('abiahome_admin_mutations'));

  if not exists (select 1 from auth.users where id = _target_user_id) then
    raise exception 'Target user does not exist';
  end if;

  if _enabled then
    insert into public.user_roles(user_id, role, granted_by)
    values (_target_user_id, _role, _actor)
    on conflict (user_id, role) do nothing;
    if found then
      insert into public.moderation_actions(actor_user_id,target_user_id,action,role_changed,reason)
      values (_actor,_target_user_id,'role_granted',_role,nullif(trim(_reason),''));
    end if;
  else
    if _role = 'admin'::public.app_role then
      select count(*) into _active_admin_count
      from public.user_roles ur
      join public.profiles p on p.id = ur.user_id
      where ur.role = 'admin'::public.app_role and not p.is_suspended;
      if _active_admin_count <= 1 then
        raise exception 'The last active administrator cannot be removed';
      end if;
    end if;
    delete from public.user_roles where user_id = _target_user_id and role = _role;
    if found then
      insert into public.moderation_actions(actor_user_id,target_user_id,action,role_changed,reason)
      values (_actor,_target_user_id,'role_revoked',_role,nullif(trim(_reason),''));
    end if;
  end if;
end;
$$;

create or replace function public.admin_set_user_suspension(
  _target_user_id uuid,
  _suspended boolean,
  _reason text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  _actor uuid := auth.uid();
  _active_admin_count integer;
  _was_suspended boolean;
begin
  if _actor is null or not public.is_active_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if _target_user_id is null or _suspended is null then
    raise exception 'Target user and suspension state are required';
  end if;
  if _target_user_id = _actor and _suspended then
    raise exception 'You cannot suspend your own administrator account' using errcode = '42501';
  end if;
  if _suspended and nullif(trim(_reason),'') is null then
    raise exception 'A reason is required to suspend an account';
  end if;

  perform pg_advisory_xact_lock(hashtext('abiahome_admin_mutations'));

  select is_suspended into _was_suspended
  from public.profiles where id = _target_user_id for update;
  if not found then
    raise exception 'Target profile does not exist';
  end if;

  if _suspended and not _was_suspended and public.has_role(_target_user_id,'admin'::public.app_role) then
    select count(*) into _active_admin_count
    from public.user_roles ur
    join public.profiles p on p.id = ur.user_id
    where ur.role = 'admin'::public.app_role and not p.is_suspended;
    if _active_admin_count <= 1 then
      raise exception 'The last active administrator cannot be suspended';
    end if;
  end if;

  update public.profiles set is_suspended = _suspended where id = _target_user_id;
  if _was_suspended is distinct from _suspended then
    insert into public.moderation_actions(actor_user_id,target_user_id,action,reason)
    values (_actor,_target_user_id,
      case when _suspended then 'account_suspended' else 'account_unsuspended' end,
      nullif(trim(_reason),''));
  end if;
end;
$$;

revoke all on function public.admin_set_user_role(uuid,public.app_role,boolean,text) from public, anon;
revoke all on function public.admin_set_user_suspension(uuid,boolean,text) from public, anon;
grant execute on function public.admin_set_user_role(uuid,public.app_role,boolean,text) to authenticated;
grant execute on function public.admin_set_user_suspension(uuid,boolean,text) to authenticated;

commit;
