-- Disability identity, kinds of disability, and accessibility needs on profiles.
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Hidden values stay in profiles; public RPCs only return a field when show_* is true.
-- Signed in directory viewers receive each member's points; anonymous callers get 0.
-- Run after demographics-setup.sql and member-moderation-setup.sql.
-- Re-run this file to add impact metric totals for disability and accessibility.
-- The live site works before this file is run.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists identifies_as_disabled text;
alter table public.profiles add column if not exists disability_kinds text[];
alter table public.profiles add column if not exists disability_other text;
alter table public.profiles add column if not exists show_disability boolean;
alter table public.profiles add column if not exists accessibility_needs text[];
alter table public.profiles add column if not exists accessibility_other text;
alter table public.profiles add column if not exists show_accessibility_needs boolean;

update public.profiles set show_disability = false where show_disability is null;
update public.profiles set show_accessibility_needs = false where show_accessibility_needs is null;

alter table public.profiles alter column show_disability set default false;
alter table public.profiles alter column show_accessibility_needs set default false;
alter table public.profiles alter column show_disability set not null;
alter table public.profiles alter column show_accessibility_needs set not null;

do $$
begin
  alter table public.profiles
    add constraint profiles_identifies_as_disabled_check
    check (identifies_as_disabled is null or identifies_as_disabled in ('yes','no','prefer_not'));
exception
  when duplicate_object then null;
end
$$;

drop function if exists public.get_public_profiles();
drop function if exists public.get_public_profile(uuid);

create or replace function public.get_public_profiles()
returns table (
  id uuid,
  full_name text,
  role public.member_role,
  email text,
  phone text,
  location text,
  demo_reel_url text,
  social_url text,
  bio text,
  availability text,
  points integer,
  total_verified_hours integer,
  is_partner boolean,
  is_donor boolean,
  is_sponsor boolean,
  membership_tier text,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  identifies_as_disabled text,
  disability_kinds text[],
  disability_other text,
  accessibility_needs text[],
  accessibility_other text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.role,
    case
      when p.show_email and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.email else null
    end,
    case
      when p.show_phone and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.phone else null
    end,
    case when p.show_location then p.location else null end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_portfolio then p.demo_reel_url
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_social then p.social_url
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_bio then p.bio
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_availability then p.availability
      else null
    end,
    case
      when auth.uid() is not null then coalesce(p.points, 0)
      else 0
    end,
    case when coalesce(p.membership_tier, 'free') in ('creator', 'industry') then p.total_verified_hours else 0 end,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false),
    coalesce(p.membership_tier, 'free'),
    case when p.show_age_band then p.age_band else null end,
    case when p.show_ethnicity then p.ethnicity_backgrounds else null end,
    case when p.show_ethnicity then p.ethnicity_other else null end,
    case when p.show_gender then p.gender_identity else null end,
    case when p.show_gender then p.gender_other else null end,
    case when p.show_newcomer then p.newcomer_status else null end,
    case when p.show_business_owner then p.business_owner_status else null end,
    case when p.show_disability then p.identifies_as_disabled else null end,
    case when p.show_disability then p.disability_kinds else null end,
    case when p.show_disability then p.disability_other else null end,
    case when p.show_accessibility_needs then p.accessibility_needs else null end,
    case when p.show_accessibility_needs then p.accessibility_other else null end
  from public.profiles p
  where p.is_approved = true
    and p.show_in_directory = true
  order by
    case when coalesce(p.membership_tier, 'free') = 'industry' then 0 else 1 end,
    p.points desc,
    p.full_name asc;
$$;

create or replace function public.get_public_profile(p_id uuid)
returns table (
  id uuid,
  full_name text,
  role public.member_role,
  email text,
  phone text,
  location text,
  demo_reel_url text,
  social_url text,
  bio text,
  availability text,
  points integer,
  total_verified_hours integer,
  is_partner boolean,
  is_donor boolean,
  is_sponsor boolean,
  membership_tier text,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  identifies_as_disabled text,
  disability_kinds text[],
  disability_other text,
  accessibility_needs text[],
  accessibility_other text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.role,
    case
      when p.show_email and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.email else null
    end,
    case
      when p.show_phone and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.phone else null
    end,
    case when p.show_location then p.location else null end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_portfolio then p.demo_reel_url
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_social then p.social_url
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_bio then p.bio
      else null
    end,
    case
      when coalesce(p.membership_tier, 'free') in ('creator', 'industry') and p.show_availability then p.availability
      else null
    end,
    case
      when auth.uid() is not null then coalesce(p.points, 0)
      else 0
    end,
    case when coalesce(p.membership_tier, 'free') in ('creator', 'industry') then p.total_verified_hours else 0 end,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false),
    coalesce(p.membership_tier, 'free'),
    case when p.show_age_band then p.age_band else null end,
    case when p.show_ethnicity then p.ethnicity_backgrounds else null end,
    case when p.show_ethnicity then p.ethnicity_other else null end,
    case when p.show_gender then p.gender_identity else null end,
    case when p.show_gender then p.gender_other else null end,
    case when p.show_newcomer then p.newcomer_status else null end,
    case when p.show_business_owner then p.business_owner_status else null end,
    case when p.show_disability then p.identifies_as_disabled else null end,
    case when p.show_disability then p.disability_kinds else null end,
    case when p.show_disability then p.disability_other else null end,
    case when p.show_accessibility_needs then p.accessibility_needs else null end,
    case when p.show_accessibility_needs then p.accessibility_other else null end
  from public.profiles p
  where p.id = p_id
    and p.is_approved = true
    and p.show_in_directory = true;
$$;

revoke all on function public.get_public_profiles() from public;
revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profiles() to anon, authenticated;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;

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
    coalesce((new.raw_user_meta_data->>'is_partner')::boolean, false),
    coalesce((new.raw_user_meta_data->>'is_donor')::boolean, false),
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

drop function if exists public.get_admin_members(text);
drop function if exists public.get_admin_member(uuid);

create or replace function public.get_admin_members(p_search text default null)
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  location text,
  role public.member_role,
  bio text,
  demo_reel_url text,
  social_url text,
  availability text,
  membership_tier text,
  created_at timestamptz,
  accepted_legal_at timestamptz,
  is_approved boolean,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  is_admin boolean,
  account_status text,
  account_status_reason text,
  identifies_as_disabled text,
  disability_kinds text[],
  disability_other text,
  accessibility_needs text[],
  accessibility_other text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.location,
    p.role,
    p.bio,
    p.demo_reel_url,
    p.social_url,
    p.availability,
    coalesce(p.membership_tier, 'free'),
    p.created_at,
    p.accepted_legal_at,
    p.is_approved,
    p.age_band,
    p.ethnicity_backgrounds,
    p.ethnicity_other,
    p.gender_identity,
    p.gender_other,
    p.newcomer_status,
    p.business_owner_status,
    coalesce(p.is_admin, false),
    coalesce(
      nullif(btrim(p.account_status), ''),
      case when p.is_approved then 'approved' else 'pending' end
    ),
    p.account_status_reason,
    p.identifies_as_disabled,
    p.disability_kinds,
    p.disability_other,
    p.accessibility_needs,
    p.accessibility_other
  from public.profiles p
  where public.current_user_is_admin()
    and (
      p_search is null
      or btrim(p_search) = ''
      or p.full_name ilike '%' || btrim(p_search) || '%'
      or p.email ilike '%' || btrim(p_search) || '%'
    )
  order by p.created_at desc;
$$;

create or replace function public.get_admin_member(p_id uuid)
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  location text,
  role public.member_role,
  bio text,
  demo_reel_url text,
  social_url text,
  availability text,
  membership_tier text,
  created_at timestamptz,
  accepted_legal_at timestamptz,
  is_approved boolean,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  is_admin boolean,
  account_status text,
  account_status_reason text,
  identifies_as_disabled text,
  disability_kinds text[],
  disability_other text,
  accessibility_needs text[],
  accessibility_other text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.location,
    p.role,
    p.bio,
    p.demo_reel_url,
    p.social_url,
    p.availability,
    coalesce(p.membership_tier, 'free'),
    p.created_at,
    p.accepted_legal_at,
    p.is_approved,
    p.age_band,
    p.ethnicity_backgrounds,
    p.ethnicity_other,
    p.gender_identity,
    p.gender_other,
    p.newcomer_status,
    p.business_owner_status,
    coalesce(p.is_admin, false),
    coalesce(
      nullif(btrim(p.account_status), ''),
      case when p.is_approved then 'approved' else 'pending' end
    ),
    p.account_status_reason,
    p.identifies_as_disabled,
    p.disability_kinds,
    p.disability_other,
    p.accessibility_needs,
    p.accessibility_other
  from public.profiles p
  where p.id = p_id
    and public.current_user_is_admin();
$$;

revoke all on function public.get_admin_members(text) from public;
revoke all on function public.get_admin_member(uuid) from public;
grant execute on function public.get_admin_members(text) to authenticated;
grant execute on function public.get_admin_member(uuid) to authenticated;

create or replace function public.get_impact_metrics()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer;
begin
  if not public.current_user_is_admin() then
    return json_build_object('error', 'Not authorized');
  end if;

  select count(*)::integer into v_total from public.profiles;

  return json_build_object(
    'total_members', v_total,
    'age', json_build_object(
      'under_18', (select count(*) from profiles where age_band = 'under_18'),
      '18_24', (select count(*) from profiles where age_band = '18_24'),
      '25_30', (select count(*) from profiles where age_band = '25_30'),
      '31_40', (select count(*) from profiles where age_band = '31_40'),
      '41_50', (select count(*) from profiles where age_band = '41_50'),
      '51_plus', (select count(*) from profiles where age_band = '51_plus'),
      'prefer_not', (select count(*) from profiles where age_band = 'prefer_not'),
      'unanswered', (select count(*) from profiles where age_band is null)
    ),
    'ethnicity', json_build_object(
      'indigenous', (select count(*) from profiles where ethnicity_backgrounds @> array['indigenous']::text[]),
      'black', (select count(*) from profiles where ethnicity_backgrounds @> array['black']::text[]),
      'east_asian', (select count(*) from profiles where ethnicity_backgrounds @> array['east_asian']::text[]),
      'south_asian', (select count(*) from profiles where ethnicity_backgrounds @> array['south_asian']::text[]),
      'southeast_asian', (select count(*) from profiles where ethnicity_backgrounds @> array['southeast_asian']::text[]),
      'mena', (select count(*) from profiles where ethnicity_backgrounds @> array['mena']::text[]),
      'latin_american', (select count(*) from profiles where ethnicity_backgrounds @> array['latin_american']::text[]),
      'white', (select count(*) from profiles where ethnicity_backgrounds @> array['white']::text[]),
      'other', (select count(*) from profiles where ethnicity_backgrounds @> array['other']::text[]),
      'prefer_not', (select count(*) from profiles where ethnicity_backgrounds @> array['prefer_not']::text[]),
      'unanswered', (select count(*) from profiles where ethnicity_backgrounds is null or cardinality(ethnicity_backgrounds) = 0)
    ),
    'gender', json_build_object(
      'woman', (select count(*) from profiles where gender_identity = 'woman'),
      'man', (select count(*) from profiles where gender_identity = 'man'),
      'non_binary', (select count(*) from profiles where gender_identity = 'non_binary'),
      'other', (select count(*) from profiles where gender_identity = 'other'),
      'prefer_not', (select count(*) from profiles where gender_identity = 'prefer_not'),
      'unanswered', (select count(*) from profiles where gender_identity is null)
    ),
    'newcomer', json_build_object(
      'yes', (select count(*) from profiles where newcomer_status = 'yes'),
      'no', (select count(*) from profiles where newcomer_status = 'no'),
      'prefer_not', (select count(*) from profiles where newcomer_status = 'prefer_not'),
      'unanswered', (select count(*) from profiles where newcomer_status is null)
    ),
    'business_owner', json_build_object(
      'yes', (select count(*) from profiles where business_owner_status = 'yes'),
      'no', (select count(*) from profiles where business_owner_status = 'no'),
      'prefer_not', (select count(*) from profiles where business_owner_status = 'prefer_not'),
      'unanswered', (select count(*) from profiles where business_owner_status is null)
    ),
    'identifies_as_disabled', json_build_object(
      'yes', (select count(*) from profiles where identifies_as_disabled = 'yes'),
      'no', (select count(*) from profiles where identifies_as_disabled = 'no'),
      'prefer_not', (select count(*) from profiles where identifies_as_disabled = 'prefer_not'),
      'unanswered', (select count(*) from profiles where identifies_as_disabled is null)
    ),
    'disability_kinds', json_build_object(
      'mobility', (select count(*) from profiles where disability_kinds @> array['mobility']::text[]),
      'vision', (select count(*) from profiles where disability_kinds @> array['vision']::text[]),
      'hearing', (select count(*) from profiles where disability_kinds @> array['hearing']::text[]),
      'speech', (select count(*) from profiles where disability_kinds @> array['speech']::text[]),
      'cognitive', (select count(*) from profiles where disability_kinds @> array['cognitive']::text[]),
      'mental_health', (select count(*) from profiles where disability_kinds @> array['mental_health']::text[]),
      'chronic_illness', (select count(*) from profiles where disability_kinds @> array['chronic_illness']::text[]),
      'neurodivergent', (select count(*) from profiles where disability_kinds @> array['neurodivergent']::text[]),
      'other', (select count(*) from profiles where disability_kinds @> array['other']::text[]),
      'prefer_not', (select count(*) from profiles where disability_kinds @> array['prefer_not']::text[]),
      'unanswered', (
        select count(*) from profiles
        where identifies_as_disabled = 'yes'
          and (disability_kinds is null or cardinality(disability_kinds) = 0)
      )
    ),
    'accessibility_needs', json_build_object(
      'captions', (select count(*) from profiles where accessibility_needs @> array['captions']::text[]),
      'sign_language', (select count(*) from profiles where accessibility_needs @> array['sign_language']::text[]),
      'audio_description', (select count(*) from profiles where accessibility_needs @> array['audio_description']::text[]),
      'step_free', (select count(*) from profiles where accessibility_needs @> array['step_free']::text[]),
      'rest_breaks', (select count(*) from profiles where accessibility_needs @> array['rest_breaks']::text[]),
      'quiet_space', (select count(*) from profiles where accessibility_needs @> array['quiet_space']::text[]),
      'large_print', (select count(*) from profiles where accessibility_needs @> array['large_print']::text[]),
      'flexible_schedule', (select count(*) from profiles where accessibility_needs @> array['flexible_schedule']::text[]),
      'support_person', (select count(*) from profiles where accessibility_needs @> array['support_person']::text[]),
      'none', (select count(*) from profiles where accessibility_needs @> array['none']::text[]),
      'other', (select count(*) from profiles where accessibility_needs @> array['other']::text[]),
      'prefer_not', (select count(*) from profiles where accessibility_needs @> array['prefer_not']::text[]),
      'unanswered', (
        select count(*) from profiles
        where accessibility_needs is null or cardinality(accessibility_needs) = 0
      )
    )
  );
end;
$$;

revoke all on function public.get_impact_metrics() from public;
grant execute on function public.get_impact_metrics() to authenticated;
