-- Donor and Partner signup codes.
-- Idempotent. Safe on the live project. Does not drop tables.
-- Codes live on platform_settings and can be changed by an admin.
-- Signup only grants Donor or Partner when the code matches. Film member
-- signup does not need a code. handle_new_user no longer trusts client
-- is_donor / is_partner flags.
-- Also clears the Donor badge on Scott Smith.
-- Admins can set or clear Donor and Partner on /admin/members
-- (admin_set_member_identity) and save codes on /admin
-- (admin_set_signup_codes).
-- Run after platform-settings-setup.sql and disability-access-setup.sql.
-- Creates platform_settings if step 9 was never applied, then grants so
-- PostgREST can see the table (PGRST205 otherwise).
-- Safe to run again. The live site works before this file is run (Donor and
-- Partner stay unavailable until the RPC exists).

create table if not exists public.platform_settings (
  id smallint primary key default 1 check (id = 1),
  send_contracts_automatically boolean default false not null,
  track_payments boolean default false not null,
  manage_workshops boolean default false not null,
  partner_signup_code text,
  donor_signup_code text,
  open_highest_tier boolean default true not null,
  updated_at timestamptz default now() not null
);

alter table public.platform_settings add column if not exists partner_signup_code text;
alter table public.platform_settings add column if not exists donor_signup_code text;
alter table public.platform_settings add column if not exists open_highest_tier boolean;
alter table public.platform_settings add column if not exists updated_at timestamptz;

alter table public.platform_settings enable row level security;

drop policy if exists "Admins read platform settings" on public.platform_settings;
create policy "Admins read platform settings"
  on public.platform_settings for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

drop policy if exists "Admins update platform settings" on public.platform_settings;
create policy "Admins update platform settings"
  on public.platform_settings for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

grant select, update on table public.platform_settings to authenticated;

insert into public.platform_settings (id)
values (1)
on conflict (id) do nothing;

update public.platform_settings
set
  partner_signup_code = coalesce(nullif(btrim(partner_signup_code), ''), 'SS-PARTNER-2026'),
  donor_signup_code = coalesce(nullif(btrim(donor_signup_code), ''), 'SS-DONOR-2026')
where id = 1;

create or replace function public.signup_kind_from_code(p_code text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := lower(btrim(coalesce(p_code, '')));
  v_partner text;
  v_donor text;
begin
  if v_code = '' then
    return null;
  end if;
  select
    lower(btrim(coalesce(partner_signup_code, ''))),
    lower(btrim(coalesce(donor_signup_code, '')))
    into v_partner, v_donor
  from public.platform_settings
  where id = 1;
  if v_partner <> '' and v_code = v_partner then
    return 'partner';
  end if;
  if v_donor <> '' and v_code = v_donor then
    return 'donor';
  end if;
  return null;
end;
$$;

create or replace function public.lookup_signup_code(p_code text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object('kind', public.signup_kind_from_code(p_code));
$$;

create or replace function public.apply_signup_code(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_donor boolean;
  v_partner boolean;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  v_kind := public.signup_kind_from_code(p_code);
  if v_kind is null then
    return json_build_object('success', false, 'error', 'That code is not valid');
  end if;
  perform set_config('spector.allow_badge_update', '1', true);
  update public.profiles
    set
      is_partner = is_partner or (v_kind = 'partner'),
      is_donor = is_donor or (v_kind = 'donor'),
      updated_at = now()
    where id = auth.uid()
    returning is_donor, is_partner into v_donor, v_partner;
  if not found then
    return json_build_object('success', false, 'error', 'Profile not found');
  end if;
  return json_build_object(
    'success', true,
    'kind', v_kind,
    'is_donor', v_donor,
    'is_partner', v_partner
  );
end;
$$;

create or replace function public.preserve_profile_badges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(current_setting('spector.allow_badge_update', true), '') = '1' then
    return new;
  end if;
  if auth.uid() is null or public.current_user_is_admin() then
    return new;
  end if;
  new.is_partner := old.is_partner;
  new.is_donor := old.is_donor;
  new.is_sponsor := old.is_sponsor;
  return new;
end;
$$;

drop trigger if exists preserve_profile_badges on public.profiles;
create trigger preserve_profile_badges
  before update on public.profiles
  for each row execute procedure public.preserve_profile_badges();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_role text := new.raw_user_meta_data->>'role';
  valid_roles text[] := array[
    'director','producer','first_ad','editor','cinematographer','actor',
    'production_designer','sound','other','writer','hair_makeup'
  ]::text[];
  chosen_role public.member_role;
  eth text[];
  kinds text[];
  needs text[];
  signup_kind text := public.signup_kind_from_code(new.raw_user_meta_data->>'signup_code');
begin
  if meta_role is not null and meta_role = any(valid_roles) then
    chosen_role := meta_role::public.member_role;
  else
    chosen_role := 'other'::public.member_role;
  end if;

  if jsonb_typeof(new.raw_user_meta_data->'ethnicity_backgrounds') = 'array' then
    select coalesce(array_agg(x), '{}'::text[])
      into eth
      from jsonb_array_elements_text(new.raw_user_meta_data->'ethnicity_backgrounds') as x;
  else
    eth := null;
  end if;

  if jsonb_typeof(new.raw_user_meta_data->'disability_kinds') = 'array' then
    select coalesce(array_agg(x), '{}'::text[])
      into kinds
      from jsonb_array_elements_text(new.raw_user_meta_data->'disability_kinds') as x;
  else
    kinds := null;
  end if;

  if jsonb_typeof(new.raw_user_meta_data->'accessibility_needs') = 'array' then
    select coalesce(array_agg(x), '{}'::text[])
      into needs
      from jsonb_array_elements_text(new.raw_user_meta_data->'accessibility_needs') as x;
  else
    needs := null;
  end if;

  insert into public.profiles (
    id, email, full_name, role, demo_reel_url, social_url, availability,
    is_partner, is_donor, is_sponsor,
    show_in_directory, show_email, show_phone, show_location,
    show_portfolio, show_social, show_bio, show_availability,
    age_band, ethnicity_backgrounds, ethnicity_other,
    gender_identity, gender_other, newcomer_status, business_owner_status,
    show_age_band, show_ethnicity, show_gender, show_newcomer, show_business_owner,
    identifies_as_disabled, disability_kinds, disability_other, show_disability,
    accessibility_needs, accessibility_other, show_accessibility_needs,
    accepted_legal_at
  ) values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    chosen_role,
    nullif(trim(coalesce(new.raw_user_meta_data->>'demo_reel_url', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'social_url', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'availability', '')), ''),
    signup_kind = 'partner',
    signup_kind = 'donor',
    coalesce((new.raw_user_meta_data->>'is_sponsor')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_in_directory')::boolean, true),
    coalesce((new.raw_user_meta_data->>'show_email')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_phone')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_location')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_portfolio')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_social')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_bio')::boolean, true),
    coalesce((new.raw_user_meta_data->>'show_availability')::boolean, false),
    nullif(new.raw_user_meta_data->>'age_band', ''),
    eth,
    nullif(trim(coalesce(new.raw_user_meta_data->>'ethnicity_other', '')), ''),
    nullif(new.raw_user_meta_data->>'gender_identity', ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'gender_other', '')), ''),
    nullif(new.raw_user_meta_data->>'newcomer_status', ''),
    nullif(new.raw_user_meta_data->>'business_owner_status', ''),
    coalesce((new.raw_user_meta_data->>'show_age_band')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_ethnicity')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_gender')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_newcomer')::boolean, false),
    coalesce((new.raw_user_meta_data->>'show_business_owner')::boolean, false),
    nullif(new.raw_user_meta_data->>'identifies_as_disabled', ''),
    kinds,
    nullif(trim(coalesce(new.raw_user_meta_data->>'disability_other', '')), ''),
    coalesce((new.raw_user_meta_data->>'show_disability')::boolean, false),
    needs,
    nullif(trim(coalesce(new.raw_user_meta_data->>'accessibility_other', '')), ''),
    coalesce((new.raw_user_meta_data->>'show_accessibility_needs')::boolean, false),
    case
      when coalesce(new.raw_user_meta_data->>'accepted_legal_at', '') <> ''
        then (new.raw_user_meta_data->>'accepted_legal_at')::timestamptz
      when coalesce((new.raw_user_meta_data->>'accepted_legal')::boolean, false) then now()
      else null
    end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke all on function public.signup_kind_from_code(text) from public;
revoke all on function public.lookup_signup_code(text) from public;
revoke all on function public.apply_signup_code(text) from public;
grant execute on function public.lookup_signup_code(text) to anon, authenticated;
grant execute on function public.apply_signup_code(text) to authenticated;

create or replace function public.admin_set_member_identity(
  p_profile_id uuid,
  p_is_donor boolean default null,
  p_is_partner boolean default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donor boolean;
  v_partner boolean;
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  if p_profile_id is null then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  if p_is_donor is null and p_is_partner is null then
    return json_build_object('success', false, 'error', 'Choose Donor or Partner to update');
  end if;
  perform set_config('spector.allow_badge_update', '1', true);
  update public.profiles
    set
      is_donor = case when p_is_donor is null then is_donor else p_is_donor end,
      is_partner = case when p_is_partner is null then is_partner else p_is_partner end,
      updated_at = now()
    where id = p_profile_id
    returning is_donor, is_partner into v_donor, v_partner;
  if not found then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  return json_build_object(
    'success', true,
    'is_donor', v_donor,
    'is_partner', v_partner
  );
end;
$$;

revoke all on function public.admin_set_member_identity(uuid, boolean, boolean) from public;
grant execute on function public.admin_set_member_identity(uuid, boolean, boolean) to authenticated;

create or replace function public.admin_set_signup_codes(
  p_partner_code text default null,
  p_donor_code text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  update public.platform_settings
    set
      partner_signup_code = nullif(btrim(coalesce(p_partner_code, '')), ''),
      donor_signup_code = nullif(btrim(coalesce(p_donor_code, '')), ''),
      updated_at = now()
    where id = 1;
  if not found then
    return json_build_object('success', false, 'error', 'Platform settings are not set up');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_set_signup_codes(text, text) from public;
grant execute on function public.admin_set_signup_codes(text, text) to authenticated;
grant select, update on table public.platform_settings to authenticated;

update public.profiles
set is_donor = false, updated_at = now()
where is_donor is true
  and (
    id = 'ed959d20-5e75-4f47-98ea-16d0ccd60875'
    or lower(btrim(coalesce(full_name, ''))) = 'scott smith'
  );

notify pgrst, 'reload schema';
