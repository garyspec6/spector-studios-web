-- Workshop announcement email opt-in.
-- Setup order step 32: docs/workshop-announcement-opt-in-setup.sql
-- Idempotent. Safe to run again. Run after admin-setup.sql (profiles.is_admin).
-- Public submit is explicit opt-in only (p_opt_in must be true). Admins read the list on /admin.

create table if not exists public.workshop_announcement_opt_ins (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  opted_in boolean not null default false,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workshop_announcement_opt_ins add column if not exists opted_in boolean;
alter table public.workshop_announcement_opt_ins add column if not exists source text;
alter table public.workshop_announcement_opt_ins add column if not exists updated_at timestamptz;
alter table public.workshop_announcement_opt_ins add column if not exists admin_seen_at timestamptz;

update public.workshop_announcement_opt_ins
  set opted_in = false
  where opted_in is null;
update public.workshop_announcement_opt_ins
  set updated_at = coalesce(updated_at, created_at, now())
  where updated_at is null;

alter table public.workshop_announcement_opt_ins alter column opted_in set default false;
alter table public.workshop_announcement_opt_ins alter column opted_in set not null;
alter table public.workshop_announcement_opt_ins alter column updated_at set default now();
alter table public.workshop_announcement_opt_ins alter column updated_at set not null;

create unique index if not exists workshop_announcement_opt_ins_email_key
  on public.workshop_announcement_opt_ins (email);

create index if not exists workshop_announcement_opt_ins_opted_in_updated_idx
  on public.workshop_announcement_opt_ins (opted_in, updated_at desc);

create index if not exists workshop_announcement_opt_ins_unseen_idx
  on public.workshop_announcement_opt_ins (opted_in, admin_seen_at, updated_at desc);

alter table public.workshop_announcement_opt_ins enable row level security;

drop policy if exists "Admins can read workshop announcement opt ins" on public.workshop_announcement_opt_ins;
create policy "Admins can read workshop announcement opt ins"
  on public.workshop_announcement_opt_ins
  for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and coalesce(p.is_admin, false) = true
    )
  );

grant usage on schema public to anon, authenticated;
grant select on public.workshop_announcement_opt_ins to authenticated;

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

create or replace function public.opt_out_workshop_announcement(p_email text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email = '' or position('@' in v_email) = 0 then
    return json_build_object('success', false, 'error', 'Enter a valid email.');
  end if;
  update public.workshop_announcement_opt_ins
    set opted_in = false,
        updated_at = now()
    where email = v_email;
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
revoke all on function public.opt_out_workshop_announcement(text) from public;
grant execute on function public.opt_out_workshop_announcement(text) to anon, authenticated;
revoke all on function public.admin_ack_workshop_opt_in(uuid) from public;
grant execute on function public.admin_ack_workshop_opt_in(uuid) to authenticated;
revoke all on function public.admin_ack_all_workshop_opt_ins() from public;
grant execute on function public.admin_ack_all_workshop_opt_ins() to authenticated;

notify pgrst, 'reload schema';
