-- Call sheets and verified hours (paid Creator / Industry feature)
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run in SQL Editor after schema and admin-setup.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists membership_tier text;
alter table public.profiles alter column membership_tier set default 'free';
update public.profiles set membership_tier = 'free' where membership_tier is null;
alter table public.profiles alter column membership_tier set not null;

do $$
begin
  alter table public.profiles
    add constraint profiles_membership_tier_check
    check (membership_tier in ('free', 'creator', 'industry'));
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.verified_hours (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  production_name text,
  department text,
  hours_worked numeric not null,
  document_url text,
  verified boolean default false,
  created_at timestamptz default now()
);

alter table public.verified_hours add column if not exists production_name text;
alter table public.verified_hours add column if not exists department text;
alter table public.verified_hours add column if not exists hours_worked numeric;
alter table public.verified_hours add column if not exists document_url text;
alter table public.verified_hours add column if not exists document_path text;
alter table public.verified_hours add column if not exists verified boolean default false;
alter table public.verified_hours add column if not exists created_at timestamptz default now();
alter table public.verified_hours add column if not exists worked_on date;
alter table public.verified_hours add column if not exists role text;
alter table public.verified_hours add column if not exists points_awarded boolean not null default false;

alter table public.verified_hours enable row level security;
alter table public.profiles enable row level security;

create or replace function public.member_can_log_hours()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and (
        coalesce(is_admin, false) = true
        or membership_tier in ('creator', 'industry')
      )
  );
$$;

revoke all on function public.member_can_log_hours() from public;
grant execute on function public.member_can_log_hours() to authenticated;

create or replace function public.protect_membership_tier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
     and new.membership_tier is distinct from old.membership_tier
     and not exists (
       select 1 from public.profiles where id = auth.uid() and coalesce(is_admin, false) = true
     ) then
    new.membership_tier := old.membership_tier;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_membership_tier on public.profiles;
create trigger protect_membership_tier
  before update on public.profiles
  for each row execute procedure public.protect_membership_tier();

drop policy if exists "Users can view own verified hours" on public.verified_hours;
create policy "Users can view own verified hours"
  on public.verified_hours for select
  to authenticated
  using (
    auth.uid() = profile_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.is_admin, false) = true)
  );

drop policy if exists "Users can insert own verified hours" on public.verified_hours;
create policy "Users can insert own verified hours"
  on public.verified_hours for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and public.member_can_log_hours()
    and (
      (document_path is not null and length(btrim(document_path)) > 0)
      or (document_url is not null and length(btrim(document_url)) > 0)
    )
  );

insert into storage.buckets (id, name, public)
values ('call-sheets', 'call-sheets', false)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Users can upload own call sheets" on storage.objects;
create policy "Users can upload own call sheets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'call-sheets'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.member_can_log_hours()
  );

drop policy if exists "Users can read own call sheets" on storage.objects;
create policy "Users can read own call sheets"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'call-sheets'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and coalesce(p.is_admin, false) = true
      )
    )
  );

drop function if exists public.get_pending_verified_hours();

create or replace function public.get_pending_verified_hours()
returns table (
  id uuid,
  profile_id uuid,
  production_name text,
  department text,
  hours_worked numeric,
  document_url text,
  document_path text,
  worked_on date,
  role text,
  created_at timestamptz,
  full_name text
)
language sql
security definer
set search_path = public
as $$
  select
    v.id,
    v.profile_id,
    v.production_name,
    v.department,
    v.hours_worked,
    v.document_url,
    v.document_path,
    v.worked_on,
    v.role,
    v.created_at,
    p.full_name
  from verified_hours v
  join profiles p on p.id = v.profile_id
  where v.verified = false
    and exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true);
$$;

create or replace function public.admin_set_membership_tier(p_email text, p_tier text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and coalesce(is_admin, false) = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if p_tier not in ('free', 'creator', 'industry') then
    return json_build_object('success', false, 'error', 'Unknown plan');
  end if;
  update profiles
    set membership_tier = p_tier, updated_at = now()
    where lower(email) = lower(trim(p_email))
    returning id into v_id;
  if v_id is null then
    return json_build_object('success', false, 'error', 'No member with that email');
  end if;
  return json_build_object('success', true, 'id', v_id, 'membership_tier', p_tier);
end;
$$;

create or replace function public.admin_list_memberships()
returns table (
  id uuid,
  email text,
  full_name text,
  membership_tier text
)
language sql
security definer
set search_path = public
as $$
  select p.id, p.email, p.full_name, p.membership_tier
  from profiles p
  where exists (select 1 from profiles a where a.id = auth.uid() and coalesce(a.is_admin, false) = true)
  order by p.created_at desc
  limit 80;
$$;

grant execute on function public.get_pending_verified_hours() to authenticated;
grant execute on function public.admin_set_membership_tier(text, text) to authenticated;
grant execute on function public.admin_list_memberships() to authenticated;
