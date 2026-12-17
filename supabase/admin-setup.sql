-- Admin Dashboard Setup
-- Run in Supabase SQL Editor

-- Add is_admin to profiles
alter table public.profiles add column if not exists is_admin boolean default false;

-- Set yourself as admin (run this after - replace with your email):
-- update public.profiles set is_admin = true where email = 'your@email.com';

-- Get pending profile approvals (admin only)
create or replace function public.get_pending_profiles()
returns setof public.profiles
language sql
security definer
set search_path = public
as $$
  select * from profiles
  where is_approved = false
  and exists (select 1 from profiles where id = auth.uid() and is_admin = true);
$$;

-- Get pending verified hours (admin only)
create or replace function public.get_pending_verified_hours()
returns table (
  id uuid,
  profile_id uuid,
  production_name text,
  department text,
  hours_worked numeric,
  document_url text,
  created_at timestamptz,
  full_name text
)
language sql
security definer
set search_path = public
as $$
  select v.id, v.profile_id, v.production_name, v.department, v.hours_worked, v.document_url, v.created_at, p.full_name
  from verified_hours v
  join profiles p on p.id = v.profile_id
  where v.verified = false
  and exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true);
$$;

-- Approve a profile
create or replace function public.admin_approve_profile(p_profile_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  update profiles set is_approved = true, updated_at = now() where id = p_profile_id;
  return json_build_object('success', true);
end;
$$;

alter table public.verified_hours
  add column if not exists points_awarded boolean not null default false;

-- Approve verified hours (adds hours to the profile and 1 point per hour)
create or replace function public.admin_approve_verified_hours(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row verified_hours%rowtype;
  v_pts integer;
begin
  if not exists (select 1 from profiles where id = auth.uid() and coalesce(is_admin, false) = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  select * into v_row from verified_hours where id = p_id and verified = false;
  if v_row is null then
    return json_build_object('success', false, 'error', 'Not found or already approved');
  end if;
  v_pts := greatest(0, round(coalesce(v_row.hours_worked, 0)))::integer;
  update verified_hours set verified = true, points_awarded = true where id = p_id;
  update profiles
    set total_verified_hours = coalesce(total_verified_hours, 0) + coalesce(v_row.hours_worked, 0),
        points = coalesce(points, 0) + v_pts,
        updated_at = now()
    where id = v_row.profile_id;
  return json_build_object('success', true, 'points_added', v_pts);
end;
$$;

grant execute on function public.get_pending_profiles() to authenticated;
grant execute on function public.get_pending_verified_hours() to authenticated;
grant execute on function public.admin_approve_profile(uuid) to authenticated;
grant execute on function public.admin_approve_verified_hours(uuid) to authenticated;
