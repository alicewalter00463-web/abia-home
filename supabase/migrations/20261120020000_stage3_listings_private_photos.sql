-- AbiaHome Stage 3: property listings and private listing-photo metadata
-- REVIEW ONLY. Depends on Stage 1 and Stage 2 migrations. Not applied remotely.

begin;

do $$ begin
  create type public.listing_status as enum ('draft','pending','approved','rejected','archived');
exception when duplicate_object then null;
end $$;

create table if not exists public.categories (
  id text primary key,
  label text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.categories(id,label,sort_order) values
 ('rent','Houses for rent',1),
 ('commercial','Commercial rentals',2),
 ('sale','Houses for sale',3),
 ('land','Land for sale',4)
on conflict (id) do update set label=excluded.label,sort_order=excluded.sort_order;

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  category_id text not null references public.categories(id),
  title text not null check (char_length(trim(title)) between 8 and 140),
  description text not null check (char_length(trim(description)) between 30 and 8000),
  city text not null check (city in ('Umuahia','Aba')),
  area text not null check (char_length(trim(area)) between 2 and 120),
  address_details text,
  price numeric(14,2) not null check (price > 0),
  price_period text check (price_period in ('year','month','once')),
  bedrooms smallint check (bedrooms between 0 and 30),
  bathrooms smallint check (bathrooms between 0 and 30),
  property_size text,
  status public.listing_status not null default 'pending',
  rejection_reason text,
  is_featured boolean not null default false,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listing_rent_period_check check (
    (category_id in ('rent','commercial') and price_period in ('year','month'))
    or (category_id in ('sale','land') and price_period = 'once')
  )
);

create index if not exists listings_public_search_idx
  on public.listings(status, city, category_id, created_at desc);
create index if not exists listings_owner_created_idx
  on public.listings(owner_id, created_at desc);

create table if not exists public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete restrict,
  object_path text not null unique,
  alt_text text,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists listing_images_listing_sort_idx
  on public.listing_images(listing_id, sort_order);

create or replace function public.prepare_listing_write()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid();
    new.status := 'pending';
    new.is_featured := false;
    new.approved_by := null;
    new.approved_at := null;
    new.rejection_reason := null;
  else
    if new.owner_id <> old.owner_id then
      raise exception 'Listing ownership cannot be changed';
    end if;
    if auth.uid() = old.owner_id then
      new.status := 'pending';
      new.is_featured := false;
      new.approved_by := null;
      new.approved_at := null;
      new.rejection_reason := null;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists listings_prepare_write on public.listings;
create trigger listings_prepare_write
before insert or update on public.listings
for each row execute function public.prepare_listing_write();


-- Public visibility is computed in a narrowly scoped SECURITY DEFINER helper.
-- It reveals only whether a listing is publicly visible, not profile fields.
create or replace function public.is_listing_publicly_visible(_listing_id uuid)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $
  select exists (
    select 1
    from public.listings l
    join public.profiles p on p.id = l.owner_id
    where l.id = _listing_id
      and l.status = 'approved'::public.listing_status
      and p.is_suspended = false
  );
$;

alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
for select to anon, authenticated using (is_active);

drop policy if exists "listings_public_approved_read" on public.listings;
create policy "listings_public_approved_read" on public.listings
for select to anon, authenticated
using (public.is_listing_publicly_visible(id));

drop policy if exists "listings_owner_read" on public.listings;
create policy "listings_owner_read" on public.listings
for select to authenticated
using (owner_id = auth.uid());

drop policy if exists "listings_admin_read" on public.listings;
create policy "listings_admin_read" on public.listings
for select to authenticated using (public.is_active_admin());

drop policy if exists "listings_owner_insert" on public.listings;
create policy "listings_owner_insert" on public.listings
for insert to authenticated
with check (
  owner_id = auth.uid()
  and not public.current_user_is_suspended()
  and (
    public.current_user_has_role('landlord'::public.app_role)
    or public.current_user_has_role('agent'::public.app_role)
    or public.current_user_has_role('seller'::public.app_role)
  )
);

drop policy if exists "listings_owner_update" on public.listings;
create policy "listings_owner_update" on public.listings
for update to authenticated
using (owner_id = auth.uid() and status in ('draft','pending','approved','rejected'))
with check (
  owner_id = auth.uid()
  and not public.current_user_is_suspended()
  and (
    public.current_user_has_role('landlord'::public.app_role)
    or public.current_user_has_role('agent'::public.app_role)
    or public.current_user_has_role('seller'::public.app_role)
  )
);

drop policy if exists "listing_images_owner_read" on public.listing_images;
create policy "listing_images_owner_read" on public.listing_images
for select to authenticated
using (owner_id = auth.uid() or public.is_active_admin());

drop policy if exists "listing_images_owner_insert" on public.listing_images;
create policy "listing_images_owner_insert" on public.listing_images
for insert to authenticated
with check (
  owner_id = auth.uid()
  and not public.current_user_is_suspended()
  and exists (select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid())
);

drop policy if exists "listing_images_owner_delete" on public.listing_images;
create policy "listing_images_owner_delete" on public.listing_images
for delete to authenticated
using (owner_id = auth.uid() and exists (
  select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()
));

-- Admin moderation: cannot approve/reject/feature own listing.
create or replace function public.admin_review_listing(
  _listing_id uuid,
  _decision public.listing_status,
  _reason text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  _actor uuid := auth.uid();
  _owner uuid;
begin
  if _actor is null or not public.is_active_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if _decision not in ('approved'::public.listing_status,'rejected'::public.listing_status) then
    raise exception 'Decision must be approved or rejected';
  end if;
  if _decision = 'rejected' and nullif(trim(_reason),'') is null then
    raise exception 'A rejection reason is required';
  end if;

  select owner_id into _owner from public.listings where id = _listing_id for update;
  if not found then raise exception 'Listing not found'; end if;
  if _owner = _actor then
    raise exception 'Administrators cannot approve or reject their own listings' using errcode = '42501';
  end if;

  update public.listings
  set status = _decision,
      rejection_reason = case when _decision = 'rejected' then trim(_reason) else null end,
      approved_by = case when _decision = 'approved' then _actor else null end,
      approved_at = case when _decision = 'approved' then now() else null end
  where id = _listing_id;
end;
$$;

create or replace function public.admin_set_listing_featured(_listing_id uuid,_featured boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare _actor uuid := auth.uid(); _owner uuid; _status public.listing_status;
begin
  if _actor is null or not public.is_active_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  select owner_id,status into _owner,_status from public.listings where id=_listing_id for update;
  if not found then raise exception 'Listing not found'; end if;
  if _owner = _actor then raise exception 'Administrators cannot feature their own listings' using errcode = '42501'; end if;
  if _featured and _status <> 'approved' then raise exception 'Only approved listings can be featured'; end if;
  update public.listings set is_featured=_featured where id=_listing_id;
end;
$$;

revoke all on function public.prepare_listing_write() from public,anon,authenticated;
revoke all on function public.is_listing_publicly_visible(uuid) from public;
grant execute on function public.is_listing_publicly_visible(uuid) to anon, authenticated;
revoke all on function public.admin_review_listing(uuid,public.listing_status,text) from public,anon;
revoke all on function public.admin_set_listing_featured(uuid,boolean) from public,anon;
grant execute on function public.admin_review_listing(uuid,public.listing_status,text) to authenticated;
grant execute on function public.admin_set_listing_featured(uuid,boolean) to authenticated;

-- Private storage bucket: object URLs are not public. Storage object policies
-- restrict uploads and reads to the owning account/admin; approved public
-- photos must be served through a server-authorized, short-lived signed URL
-- endpoint added in the application layer.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('abiahome-listing-photos','abiahome-listing-photos',false,10485760,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=10485760,
  allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "listing_photo_owner_upload" on storage.objects;
create policy "listing_photo_owner_upload" on storage.objects
for insert to authenticated
with check (
  bucket_id='abiahome-listing-photos'
  and (storage.foldername(name))[1]=auth.uid()::text
  and not public.current_user_is_suspended()
);

drop policy if exists "listing_photo_owner_read" on storage.objects;
create policy "listing_photo_owner_read" on storage.objects
for select to authenticated
using (
  bucket_id='abiahome-listing-photos'
  and (
    (storage.foldername(name))[1]=auth.uid()::text
    or public.is_active_admin()
  )
);

drop policy if exists "listing_photo_owner_delete" on storage.objects;
create policy "listing_photo_owner_delete" on storage.objects
for delete to authenticated
using (
  bucket_id='abiahome-listing-photos'
  and (storage.foldername(name))[1]=auth.uid()::text
);

commit;
