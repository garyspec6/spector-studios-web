-- Per-field Show on directory flags for name, role, photos, points, hours,
-- workshops, Partner, and Donor. Public RPCs only return a field when that
-- flag is on. RPCs also return the show_* flags so the directory can hide
-- photos and workshops without guessing. Ends with NOTIFY so PostgREST
-- reloads the profiles schema cache and profile Save can persist those
-- columns. Idempotent. Safe to run again.
-- Run after directory-member-points-setup.sql (step 21) and profile-visibility-setup.sql.
-- The live site works before this file is run; hiding name, role, photos,
-- points, hours, workshops, and badges needs these columns and RPCs.

alter table public.profiles add column if not exists show_name boolean;
alter table public.profiles add column if not exists show_role boolean;
alter table public.profiles add column if not exists show_photos boolean;
alter table public.profiles add column if not exists show_points boolean;
alter table public.profiles add column if not exists show_hours boolean;
alter table public.profiles add column if not exists show_workshops boolean;
alter table public.profiles add column if not exists show_partner boolean;
alter table public.profiles add column if not exists show_donor boolean;

update public.profiles set show_name = true where show_name is null;
update public.profiles set show_role = true where show_role is null;
update public.profiles set show_photos = true where show_photos is null;
update public.profiles set show_points = true where show_points is null;
update public.profiles set show_hours = true where show_hours is null;
update public.profiles set show_workshops = true where show_workshops is null;
update public.profiles set show_partner = true where show_partner is null;
update public.profiles set show_donor = true where show_donor is null;

alter table public.profiles alter column show_name set default true;
alter table public.profiles alter column show_role set default true;
alter table public.profiles alter column show_photos set default true;
alter table public.profiles alter column show_points set default true;
alter table public.profiles alter column show_hours set default true;
alter table public.profiles alter column show_workshops set default true;
alter table public.profiles alter column show_partner set default true;
alter table public.profiles alter column show_donor set default true;

alter table public.profiles alter column show_name set not null;
alter table public.profiles alter column show_role set not null;
alter table public.profiles alter column show_photos set not null;
alter table public.profiles alter column show_points set not null;
alter table public.profiles alter column show_hours set not null;
alter table public.profiles alter column show_workshops set not null;
alter table public.profiles alter column show_partner set not null;
alter table public.profiles alter column show_donor set not null;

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
  accessibility_other text,
  show_photos boolean,
  show_workshops boolean,
  show_in_directory boolean,
  show_name boolean,
  show_role boolean,
  show_email boolean,
  show_phone boolean,
  show_location boolean,
  show_portfolio boolean,
  show_social boolean,
  show_bio boolean,
  show_availability boolean,
  show_points boolean,
  show_hours boolean,
  show_partner boolean,
  show_donor boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    case when coalesce(p.show_name, true) then p.full_name else null end,
    case when coalesce(p.show_role, true) then p.role else null end,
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
      when coalesce(p.show_points, true) and auth.uid() is not null then coalesce(p.points, 0)
      else 0
    end,
    case
      when coalesce(p.show_hours, true) and coalesce(p.membership_tier, 'free') in ('creator', 'industry')
        then p.total_verified_hours
      else 0
    end,
    case when coalesce(p.show_partner, true) then p.is_partner else false end,
    case when coalesce(p.show_donor, true) then p.is_donor else false end,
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
    case when p.show_accessibility_needs then p.accessibility_other else null end,
    coalesce(p.show_photos, true),
    coalesce(p.show_workshops, true),
    coalesce(p.show_in_directory, true),
    coalesce(p.show_name, true),
    coalesce(p.show_role, true),
    coalesce(p.show_email, false),
    coalesce(p.show_phone, false),
    coalesce(p.show_location, false),
    coalesce(p.show_portfolio, false),
    coalesce(p.show_social, false),
    coalesce(p.show_bio, true),
    coalesce(p.show_availability, false),
    coalesce(p.show_points, true),
    coalesce(p.show_hours, true),
    coalesce(p.show_partner, true),
    coalesce(p.show_donor, true)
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
  accessibility_other text,
  show_photos boolean,
  show_workshops boolean,
  show_in_directory boolean,
  show_name boolean,
  show_role boolean,
  show_email boolean,
  show_phone boolean,
  show_location boolean,
  show_portfolio boolean,
  show_social boolean,
  show_bio boolean,
  show_availability boolean,
  show_points boolean,
  show_hours boolean,
  show_partner boolean,
  show_donor boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    case when coalesce(p.show_name, true) then p.full_name else null end,
    case when coalesce(p.show_role, true) then p.role else null end,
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
      when coalesce(p.show_points, true) and auth.uid() is not null then coalesce(p.points, 0)
      else 0
    end,
    case
      when coalesce(p.show_hours, true) and coalesce(p.membership_tier, 'free') in ('creator', 'industry')
        then p.total_verified_hours
      else 0
    end,
    case when coalesce(p.show_partner, true) then p.is_partner else false end,
    case when coalesce(p.show_donor, true) then p.is_donor else false end,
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
    case when p.show_accessibility_needs then p.accessibility_other else null end,
    coalesce(p.show_photos, true),
    coalesce(p.show_workshops, true),
    coalesce(p.show_in_directory, true),
    coalesce(p.show_name, true),
    coalesce(p.show_role, true),
    coalesce(p.show_email, false),
    coalesce(p.show_phone, false),
    coalesce(p.show_location, false),
    coalesce(p.show_portfolio, false),
    coalesce(p.show_social, false),
    coalesce(p.show_bio, true),
    coalesce(p.show_availability, false),
    coalesce(p.show_points, true),
    coalesce(p.show_hours, true),
    coalesce(p.show_partner, true),
    coalesce(p.show_donor, true)
  from public.profiles p
  where p.id = p_id
    and p.is_approved = true
    and p.show_in_directory = true;
$$;

revoke all on function public.get_public_profiles() from public;
revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profiles() to anon, authenticated;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
