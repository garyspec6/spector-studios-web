-- 1 point per verified hour when an admin approves a call sheet.
-- Upload does not add points. Idempotent. Safe to run again.
-- Run after admin-setup.sql (step 2) and call-sheets-hours-setup.sql (step 10).
-- The live site works before this file is run; points for hours need this file.

alter table public.verified_hours
  add column if not exists points_awarded boolean not null default false;

-- Already-verified rows that never received points: award once.
do $$
declare
  r record;
  v_pts integer;
begin
  for r in
    select id, profile_id, hours_worked
    from public.verified_hours
    where verified = true
      and points_awarded = false
  loop
    v_pts := greatest(0, round(coalesce(r.hours_worked, 0)))::integer;
    if v_pts > 0 then
      update public.profiles
        set points = coalesce(points, 0) + v_pts,
            updated_at = now()
        where id = r.profile_id;
    end if;
    update public.verified_hours
      set points_awarded = true
      where id = r.id;
  end loop;
end;
$$;

create or replace function public.admin_approve_verified_hours(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.verified_hours%rowtype;
  v_pts integer;
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and coalesce(is_admin, false) = true
  ) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  select * into v_row
  from public.verified_hours
  where id = p_id and verified = false;
  if v_row is null then
    return json_build_object('success', false, 'error', 'Not found or already approved');
  end if;
  v_pts := greatest(0, round(coalesce(v_row.hours_worked, 0)))::integer;
  update public.verified_hours
    set verified = true, points_awarded = true
    where id = p_id;
  update public.profiles
    set total_verified_hours = coalesce(total_verified_hours, 0) + coalesce(v_row.hours_worked, 0),
        points = coalesce(points, 0) + v_pts,
        updated_at = now()
    where id = v_row.profile_id;
  return json_build_object('success', true, 'points_added', v_pts);
end;
$$;

revoke all on function public.admin_approve_verified_hours(uuid) from public;
grant execute on function public.admin_approve_verified_hours(uuid) to authenticated;

notify pgrst, 'reload schema';
