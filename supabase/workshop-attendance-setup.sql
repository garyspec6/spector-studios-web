-- Workshop attendance (in-person days, 20 points each, admin confirmed)
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run in SQL Editor after schema and admin-setup.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists points integer default 0 not null;

create table if not exists public.workshop_attendance (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  workshop_name text not null,
  workshop_day date not null,
  status text not null default 'pending',
  certificate_path text,
  source text not null default 'claim',
  points_awarded boolean not null default false,
  created_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles
);

alter table public.workshop_attendance add column if not exists workshop_name text;
alter table public.workshop_attendance add column if not exists workshop_day date;
alter table public.workshop_attendance add column if not exists status text;
alter table public.workshop_attendance add column if not exists certificate_path text;
alter table public.workshop_attendance add column if not exists source text;
alter table public.workshop_attendance add column if not exists points_awarded boolean not null default false;
alter table public.workshop_attendance add column if not exists created_at timestamptz default now();
alter table public.workshop_attendance add column if not exists reviewed_at timestamptz;
alter table public.workshop_attendance add column if not exists reviewed_by uuid;

update public.workshop_attendance set status = 'pending' where status is null;
alter table public.workshop_attendance alter column status set default 'pending';
alter table public.workshop_attendance alter column status set not null;

update public.workshop_attendance set source = 'claim' where source is null;
alter table public.workshop_attendance alter column source set default 'claim';
alter table public.workshop_attendance alter column source set not null;

do $$
begin
  alter table public.workshop_attendance
    add constraint workshop_attendance_status_check
    check (status in ('pending', 'approved', 'rejected'));
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.workshop_attendance
    add constraint workshop_attendance_source_check
    check (source in ('claim', 'check_in'));
exception
  when duplicate_object then null;
end
$$;

create unique index if not exists workshop_attendance_one_open_day
  on public.workshop_attendance (profile_id, lower(workshop_name), workshop_day)
  where status in ('pending', 'approved');

alter table public.workshop_attendance enable row level security;

drop policy if exists "Approved workshop attendance is public" on public.workshop_attendance;
create policy "Approved workshop attendance is public"
  on public.workshop_attendance for select
  using (
    status = 'approved'
    or profile_id = auth.uid()
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

drop policy if exists "Members can claim workshop attendance" on public.workshop_attendance;
create policy "Members can claim workshop attendance"
  on public.workshop_attendance for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'pending'
    and points_awarded = false
    and source = 'claim'
  );

grant select on public.workshop_attendance to anon, authenticated;
grant insert on public.workshop_attendance to authenticated;

insert into storage.buckets (id, name, public)
values ('workshop-certs', 'workshop-certs', false)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Members can upload workshop certificates" on storage.objects;
create policy "Members can upload workshop certificates"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'workshop-certs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members can read own workshop certificates" on storage.objects;
create policy "Members can read own workshop certificates"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'workshop-certs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and coalesce(p.is_admin, false) = true
      )
    )
  );

create or replace function public.claim_workshop_attendance(
  p_workshop_name text,
  p_workshop_day date,
  p_certificate_path text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(p_workshop_name);
  v_id uuid;
  v_status text;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if v_name is null or v_name = '' or p_workshop_day is null then
    return json_build_object('success', false, 'error', 'Workshop name and date are required');
  end if;

  select id, status into v_id, v_status
  from workshop_attendance
  where profile_id = auth.uid()
    and lower(workshop_name) = lower(v_name)
    and workshop_day = p_workshop_day
  order by created_at desc
  limit 1;

  if v_status = 'approved' then
    return json_build_object('success', false, 'error', 'This workshop day is already approved');
  end if;
  if v_status = 'pending' then
    return json_build_object('success', false, 'error', 'This workshop day is already waiting for review');
  end if;
  if v_status = 'rejected' then
    update workshop_attendance
      set status = 'pending',
          certificate_path = coalesce(p_certificate_path, certificate_path),
          source = 'claim',
          reviewed_at = null,
          reviewed_by = null
      where id = v_id;
    return json_build_object('success', true, 'id', v_id);
  end if;

  insert into workshop_attendance (
    profile_id, workshop_name, workshop_day, status, certificate_path, source, points_awarded
  ) values (
    auth.uid(), v_name, p_workshop_day, 'pending', p_certificate_path, 'claim', false
  ) returning id into v_id;

  return json_build_object('success', true, 'id', v_id);
end;
$$;

create or replace function public.admin_set_workshop_attendance_status(p_id uuid, p_status text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row workshop_attendance%rowtype;
begin
  if not exists (select 1 from profiles where id = auth.uid() and coalesce(is_admin, false) = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if p_status not in ('approved', 'rejected') then
    return json_build_object('success', false, 'error', 'Unknown status');
  end if;

  select * into v_row from workshop_attendance where id = p_id;
  if v_row.id is null then
    return json_build_object('success', false, 'error', 'Not found');
  end if;

  if p_status = 'rejected' then
    if v_row.status = 'approved' and v_row.points_awarded then
      return json_build_object('success', false, 'error', 'Approved days with points cannot be rejected here');
    end if;
    update workshop_attendance
      set status = 'rejected', reviewed_at = now(), reviewed_by = auth.uid()
      where id = p_id;
    return json_build_object('success', true, 'status', 'rejected');
  end if;

  update workshop_attendance
    set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_id;

  if not v_row.points_awarded then
    update profiles
      set points = coalesce(points, 0) + 20, updated_at = now()
      where id = v_row.profile_id;
    update workshop_attendance set points_awarded = true where id = p_id;
  end if;

  return json_build_object('success', true, 'status', 'approved', 'points_added', (not v_row.points_awarded));
end;
$$;

create or replace function public.admin_check_in_workshop(
  p_email text,
  p_workshop_name text,
  p_workshop_day date
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid;
  v_name text := trim(p_workshop_name);
  v_row workshop_attendance%rowtype;
  v_id uuid;
  v_added boolean := false;
begin
  if not exists (select 1 from profiles where id = auth.uid() and coalesce(is_admin, false) = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if v_name is null or v_name = '' or p_workshop_day is null then
    return json_build_object('success', false, 'error', 'Workshop name and date are required');
  end if;

  select id into v_profile_id from profiles where lower(email) = lower(trim(p_email));
  if v_profile_id is null then
    return json_build_object('success', false, 'error', 'No member with that email');
  end if;

  select * into v_row
  from workshop_attendance
  where profile_id = v_profile_id
    and lower(workshop_name) = lower(v_name)
    and workshop_day = p_workshop_day
  order by created_at desc
  limit 1;

  if v_row.id is not null then
    v_id := v_row.id;
    update workshop_attendance
      set status = 'approved',
          source = 'check_in',
          reviewed_at = now(),
          reviewed_by = auth.uid()
      where id = v_id;
    if not v_row.points_awarded then
      update profiles
        set points = coalesce(points, 0) + 20, updated_at = now()
        where id = v_profile_id;
      update workshop_attendance set points_awarded = true where id = v_id;
      v_added := true;
    end if;
    return json_build_object('success', true, 'id', v_id, 'points_added', v_added);
  end if;

  insert into workshop_attendance (
    profile_id, workshop_name, workshop_day, status, source, points_awarded, reviewed_at, reviewed_by
  ) values (
    v_profile_id, v_name, p_workshop_day, 'approved', 'check_in', true, now(), auth.uid()
  ) returning id into v_id;

  update profiles
    set points = coalesce(points, 0) + 20, updated_at = now()
    where id = v_profile_id;

  return json_build_object('success', true, 'id', v_id, 'points_added', true);
end;
$$;

drop function if exists public.get_pending_workshop_attendance();

create or replace function public.get_pending_workshop_attendance()
returns table (
  id uuid,
  profile_id uuid,
  workshop_name text,
  workshop_day date,
  certificate_path text,
  source text,
  created_at timestamptz,
  full_name text,
  email text
)
language sql
security definer
set search_path = public
as $$
  select
    a.id,
    a.profile_id,
    a.workshop_name,
    a.workshop_day,
    a.certificate_path,
    a.source,
    a.created_at,
    p.full_name,
    p.email
  from workshop_attendance a
  join profiles p on p.id = a.profile_id
  where a.status = 'pending'
    and exists (select 1 from profiles x where x.id = auth.uid() and coalesce(x.is_admin, false) = true)
  order by a.created_at asc;
$$;

grant execute on function public.claim_workshop_attendance(text, date, text) to authenticated;
grant execute on function public.admin_set_workshop_attendance_status(uuid, text) to authenticated;
grant execute on function public.admin_check_in_workshop(text, text, date) to authenticated;
grant execute on function public.get_pending_workshop_attendance() to authenticated;
