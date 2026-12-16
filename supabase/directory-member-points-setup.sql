-- Directory points for signed-in members.
-- Idempotent. Recreates get_public_profiles and get_public_profile only.
-- Logged-in callers receive each listed member's real points.
-- Anonymous callers receive 0 so points stay off the public internet.
-- Run after disability-access-setup.sql. Safe to run again.
-- The live site works before this file is run.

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
