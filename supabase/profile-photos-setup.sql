-- Profile headshots and company logos. Pending until an admin approves.
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Private storage bucket profile-photos with RLS. Approved files are readable
-- by anyone so the directory can show them; pending files are owner and admin only.
-- Run after admin-setup. Safe to run again. The live site works before this file is run.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and coalesce(p.is_admin, false) = true
  );
$$;

revoke all on function public.current_user_is_admin() from public;
grant execute on function public.current_user_is_admin() to authenticated, anon;

create table if not exists public.profile_images (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  kind text not null,
  storage_path text not null,
  status text not null default 'pending',
  rejection_reason text,
  created_at timestamptz default now() not null,
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles
);

alter table public.profile_images add column if not exists kind text;
alter table public.profile_images add column if not exists storage_path text;
alter table public.profile_images add column if not exists status text;
alter table public.profile_images add column if not exists rejection_reason text;
alter table public.profile_images add column if not exists created_at timestamptz default now();
alter table public.profile_images add column if not exists reviewed_at timestamptz;
alter table public.profile_images add column if not exists reviewed_by uuid;

update public.profile_images set status = 'pending' where status is null;
alter table public.profile_images alter column status set default 'pending';
alter table public.profile_images alter column kind set not null;
alter table public.profile_images alter column storage_path set not null;
alter table public.profile_images alter column status set not null;

do $$
begin
  alter table public.profile_images
    add constraint profile_images_kind_check
    check (kind in ('headshot', 'company_logo'));
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.profile_images
    add constraint profile_images_status_check
    check (status in ('pending', 'approved', 'rejected', 'replaced'));
exception
  when duplicate_object then null;
end
$$;

alter table public.profiles add column if not exists headshot_path text;
alter table public.profiles add column if not exists company_logo_path text;

create unique index if not exists profile_images_one_pending
  on public.profile_images (profile_id, kind)
  where status = 'pending';

with ranked as (
  select
    id,
    row_number() over (
      partition by profile_id, kind
      order by coalesce(reviewed_at, created_at) desc, created_at desc, id desc
    ) as rn
  from public.profile_images
  where status = 'approved'
)
update public.profile_images p
set status = 'replaced', reviewed_at = coalesce(p.reviewed_at, now())
from ranked r
where p.id = r.id and r.rn > 1;

create unique index if not exists profile_images_one_approved
  on public.profile_images (profile_id, kind)
  where status = 'approved';

create index if not exists profile_images_profile_status_idx
  on public.profile_images (profile_id, kind, status);

alter table public.profile_images enable row level security;

drop policy if exists "Profile images readable by owner admin or if approved" on public.profile_images;
create policy "Profile images readable by owner admin or if approved"
  on public.profile_images for select
  using (
    status = 'approved'
    or profile_id = auth.uid()
    or public.current_user_is_admin()
  );

grant select on public.profile_images to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', false)
on conflict (id) do update set public = false;

drop policy if exists "Members can upload profile photos" on storage.objects;
create policy "Members can upload profile photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (storage.foldername(name))[2] in ('headshot', 'company_logo')
  );

drop policy if exists "Owners can read own profile photos" on storage.objects;
create policy "Owners can read own profile photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins can read profile photos" on storage.objects;
create policy "Admins can read profile photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and public.current_user_is_admin()
  );

drop policy if exists "Approved profile photos are readable" on storage.objects;
create policy "Approved profile photos are readable"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'profile-photos'
    and exists (
      select 1 from public.profile_images i
      where i.storage_path = name
        and i.status = 'approved'
    )
  );

create or replace function public.submit_profile_image(p_kind text, p_path text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_path text := btrim(coalesce(p_path, ''));
  v_kind text := btrim(coalesce(p_kind, ''));
  v_ext text;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if to_regprocedure('public.member_can_use_account()') is not null
     and public.member_can_use_account() is not true then
    return json_build_object('success', false, 'error', 'This account cannot upload photos right now');
  end if;
  if v_kind not in ('headshot', 'company_logo') then
    return json_build_object('success', false, 'error', 'Choose a headshot or company logo');
  end if;
  if split_part(v_path, '/', 1) <> auth.uid()::text
     or split_part(v_path, '/', 2) <> v_kind
     or char_length(v_path) < 20
     or char_length(v_path) > 240 then
    return json_build_object('success', false, 'error', 'That file path is not allowed');
  end if;
  v_ext := lower(substring(v_path from '\.([a-z0-9]+)$'));
  if v_ext not in ('jpg', 'jpeg', 'png', 'webp') then
    return json_build_object('success', false, 'error', 'Upload a JPG, PNG, or WebP photo');
  end if;

  update public.profile_images
    set status = 'replaced', reviewed_at = now()
    where profile_id = auth.uid()
      and kind = v_kind
      and status = 'pending';

  insert into public.profile_images (profile_id, kind, storage_path, status)
  values (auth.uid(), v_kind, v_path, 'pending')
  returning id into v_id;

  return json_build_object('success', true, 'id', v_id);
end;
$$;

create or replace function public.admin_review_profile_image(
  p_id uuid,
  p_status text,
  p_reason text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.profile_images;
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if p_status not in ('approved', 'rejected') then
    return json_build_object('success', false, 'error', 'Unknown status');
  end if;

  select * into v_row from public.profile_images where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Not found');
  end if;
  if v_row.status <> 'pending' then
    return json_build_object('success', false, 'error', 'That photo is not waiting for review');
  end if;

  if p_status = 'approved' then
    update public.profile_images
      set status = 'replaced', reviewed_at = now(), reviewed_by = auth.uid()
      where profile_id = v_row.profile_id
        and kind = v_row.kind
        and status = 'approved'
        and id <> p_id;

    update public.profile_images
      set
        status = 'approved',
        rejection_reason = null,
        reviewed_at = now(),
        reviewed_by = auth.uid()
      where id = p_id;

    update public.profiles
      set
        headshot_path = case when v_row.kind = 'headshot' then v_row.storage_path else headshot_path end,
        company_logo_path = case when v_row.kind = 'company_logo' then v_row.storage_path else company_logo_path end,
        updated_at = now()
      where id = v_row.profile_id;
  else
    update public.profile_images
      set
        status = 'rejected',
        rejection_reason = nullif(btrim(coalesce(p_reason, '')), ''),
        reviewed_at = now(),
        reviewed_by = auth.uid()
      where id = p_id;
  end if;

  return json_build_object('success', true, 'status', p_status);
end;
$$;

drop function if exists public.get_pending_profile_images();

create or replace function public.get_pending_profile_images()
returns table (
  id uuid,
  profile_id uuid,
  kind text,
  storage_path text,
  created_at timestamptz,
  full_name text,
  email text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    i.id,
    i.profile_id,
    i.kind,
    i.storage_path,
    i.created_at,
    p.full_name,
    p.email
  from public.profile_images i
  join public.profiles p on p.id = i.profile_id
  where i.status = 'pending'
    and public.current_user_is_admin()
  order by i.created_at asc;
$$;

drop function if exists public.get_directory_photos();
drop function if exists public.get_directory_photos(uuid);

create or replace function public.get_directory_photos(p_profile_id uuid default null)
returns table (
  profile_id uuid,
  id uuid,
  kind text,
  storage_path text,
  created_at timestamptz,
  reviewed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with latest as (
    select distinct on (i.profile_id, i.kind)
      i.profile_id,
      i.id,
      i.kind,
      i.storage_path,
      i.created_at,
      i.reviewed_at
    from public.profile_images i
    where i.status = 'approved'
      and i.kind in ('headshot', 'company_logo')
      and (p_profile_id is null or i.profile_id = p_profile_id)
    order by
      i.profile_id,
      i.kind,
      coalesce(i.reviewed_at, i.created_at) desc,
      i.created_at desc,
      i.id desc
  )
  select
    p.id,
    l.id,
    k.kind,
    coalesce(
      l.storage_path,
      case
        when k.kind = 'headshot' then nullif(p.headshot_path, '')
        else nullif(p.company_logo_path, '')
      end
    ) as storage_path,
    l.created_at,
    l.reviewed_at
  from public.profiles p
  cross join (values ('headshot'::text), ('company_logo'::text)) as k(kind)
  left join latest l on l.profile_id = p.id and l.kind = k.kind
  where (p_profile_id is null or p.id = p_profile_id)
    and coalesce(p.is_approved, false) = true
    and coalesce(p.show_in_directory, true) is true
    and coalesce(
      l.storage_path,
      case
        when k.kind = 'headshot' then nullif(p.headshot_path, '')
        else nullif(p.company_logo_path, '')
      end
    ) is not null;
$$;

revoke all on function public.submit_profile_image(text, text) from public;
revoke all on function public.admin_review_profile_image(uuid, text, text) from public;
revoke all on function public.get_pending_profile_images() from public;
revoke all on function public.get_directory_photos(uuid) from public;
grant execute on function public.submit_profile_image(text, text) to authenticated;
grant execute on function public.admin_review_profile_image(uuid, text, text) to authenticated;
grant execute on function public.get_pending_profile_images() to authenticated;
grant execute on function public.get_directory_photos(uuid) to anon, authenticated;
