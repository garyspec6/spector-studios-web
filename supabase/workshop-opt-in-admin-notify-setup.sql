-- Workshop opt-in admin inbox (unseen flag + mark seen).
-- Setup order step 34: docs/workshop-opt-in-admin-notify-setup.sql
-- Run after workshop-announcement-opt-in-setup.sql (step 32) if that older file
-- already created the table without admin_seen_at.
-- Skip this if you re-run an updated step 32. Safe to run again.

alter table public.workshop_announcement_opt_ins add column if not exists admin_seen_at timestamptz;

create index if not exists workshop_announcement_opt_ins_unseen_idx
  on public.workshop_announcement_opt_ins (opted_in, admin_seen_at, updated_at desc);

create or replace function public.submit_workshop_announcement_opt_in(
  p_email text,
  p_opt_in boolean,
  p_source text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_source text;
begin
  if coalesce(p_opt_in, false) is not true then
    return json_build_object('success', false, 'error', 'Check the box to opt in.');
  end if;
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email = '' or position('@' in v_email) = 0 then
    return json_build_object('success', false, 'error', 'Enter a valid email.');
  end if;
  v_source := nullif(btrim(coalesce(p_source, '')), '');
  insert into public.workshop_announcement_opt_ins (email, opted_in, source, updated_at, admin_seen_at)
  values (v_email, true, v_source, now(), null)
  on conflict (email) do update
    set opted_in = true,
        source = coalesce(excluded.source, public.workshop_announcement_opt_ins.source),
        updated_at = now(),
        admin_seen_at = null;
  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_ack_workshop_opt_in(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and coalesce(p.is_admin, false) = true
  ) then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  update public.workshop_announcement_opt_ins
    set admin_seen_at = now()
    where id = p_id
      and opted_in = true;
  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_ack_all_workshop_opt_ins()
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and coalesce(p.is_admin, false) = true
  ) then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  update public.workshop_announcement_opt_ins
    set admin_seen_at = now()
    where opted_in = true
      and admin_seen_at is null;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.submit_workshop_announcement_opt_in(text, boolean, text) from public;
grant execute on function public.submit_workshop_announcement_opt_in(text, boolean, text) to anon, authenticated;
revoke all on function public.admin_ack_workshop_opt_in(uuid) from public;
grant execute on function public.admin_ack_workshop_opt_in(uuid) to authenticated;
revoke all on function public.admin_ack_all_workshop_opt_ins() from public;
grant execute on function public.admin_ack_all_workshop_opt_ins() to authenticated;

notify pgrst, 'reload schema';
