-- Tier access: shared member_meets_tier() plus RLS/RPC for Creator and Industry features.
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run after call-sheets-hours-setup (membership_tier). Site works before this file is run.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists membership_tier text;
alter table public.profiles alter column membership_tier set default 'free';
update public.profiles set membership_tier = 'free' where membership_tier is null;

do $$
begin
  alter table public.profiles
    add constraint profiles_membership_tier_check
    check (membership_tier in ('free', 'creator', 'industry'));
exception
  when duplicate_object then null;
end
$$;

create or replace function public.member_meets_tier(p_min text)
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
        or (
          case coalesce(membership_tier, 'free')
            when 'industry' then 2
            when 'creator' then 1
            else 0
          end
          >=
          case coalesce(p_min, 'free')
            when 'industry' then 2
            when 'creator' then 1
            else 0
          end
        )
      )
  );
$$;

revoke all on function public.member_meets_tier(text) from public;
grant execute on function public.member_meets_tier(text) to authenticated, anon;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

revoke all on function public.current_user_is_admin() from public;
grant execute on function public.current_user_is_admin() to authenticated, anon;

create or replace function public.member_can_log_hours()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.member_meets_tier('creator');
$$;

revoke all on function public.member_can_log_hours() from public;
grant execute on function public.member_can_log_hours() to authenticated;

-- Training: watch is public; completing modules needs Creator+.
create or replace function public.complete_training_module(p_module_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_module record;
  v_exists boolean;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if not public.member_meets_tier('creator') then
    return json_build_object('success', false, 'error', 'Creator Membership is required to complete training modules.');
  end if;

  select * into v_module from training_modules where id = p_module_id;
  if v_module is null then
    return json_build_object('success', false, 'error', 'Module not found');
  end if;

  select exists(
    select 1 from certifications
    where profile_id = auth.uid() and module_name = v_module.name
  ) into v_exists;
  if v_exists then
    return json_build_object('success', false, 'error', 'Already completed');
  end if;

  insert into certifications (profile_id, module_name)
  values (auth.uid(), v_module.name);

  update profiles
  set points = points + v_module.points_awarded,
      updated_at = now()
  where id = auth.uid();

  return json_build_object('success', true, 'points_added', v_module.points_awarded);
end;
$$;

revoke all on function public.complete_training_module(uuid) from public;
grant execute on function public.complete_training_module(uuid) to authenticated;

-- Equipment posting needs Creator+. Browse stays public.
create or replace function public.submit_member_equipment(
  p_title text,
  p_category text,
  p_description text,
  p_daily_price numeric,
  p_city text,
  p_contact_method text,
  p_photo_path text,
  p_waiver_name text,
  p_accepted boolean
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_waiver text :=
    'I have read this waiver. I understand and agree that Spector Studios is not liable for any damage, loss, or theft of equipment listed or rented through this website. I list this equipment at my own risk. I am responsible for my own insurance, agreements, and any dispute with a renter.';
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if not public.member_meets_tier('creator') then
    return json_build_object('success', false, 'error', 'Creator Membership is required to post equipment rentals.');
  end if;
  if p_accepted is not true then
    return json_build_object('success', false, 'error', 'You must agree to the waiver');
  end if;
  if char_length(trim(coalesce(p_waiver_name, ''))) < 2 then
    return json_build_object('success', false, 'error', 'Type your full name as a signature');
  end if;
  if char_length(trim(coalesce(p_title, ''))) < 2
     or char_length(trim(coalesce(p_category, ''))) < 1
     or char_length(trim(coalesce(p_description, ''))) < 4
     or char_length(trim(coalesce(p_city, ''))) < 2
     or char_length(trim(coalesce(p_contact_method, ''))) < 3
     or p_daily_price is null
     or p_daily_price < 0 then
    return json_build_object('success', false, 'error', 'Fill in title, category, description, daily price, city, and contact');
  end if;

  insert into member_equipment_listings (
    profile_id, title, category, description, daily_price, city, contact_method,
    photo_path, status, waiver_text, waiver_name, waiver_signed_at
  ) values (
    auth.uid(),
    trim(p_title),
    trim(p_category),
    trim(p_description),
    p_daily_price,
    trim(p_city),
    trim(p_contact_method),
    p_photo_path,
    'pending',
    v_waiver,
    trim(p_waiver_name),
    now()
  ) returning id into v_id;

  return json_build_object('success', true, 'id', v_id);
end;
$$;

revoke all on function public.submit_member_equipment(text, text, text, numeric, text, text, text, text, boolean) from public;
grant execute on function public.submit_member_equipment(text, text, text, numeric, text, text, text, text, boolean) to authenticated;

drop policy if exists "Members can insert pending equipment" on public.member_equipment_listings;
create policy "Members can insert pending equipment"
  on public.member_equipment_listings for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'pending'
    and public.member_meets_tier('creator')
    and char_length(trim(waiver_name)) >= 2
    and waiver_text = 'I have read this waiver. I understand and agree that Spector Studios is not liable for any damage, loss, or theft of equipment listed or rented through this website. I list this equipment at my own risk. I am responsible for my own insurance, agreements, and any dispute with a renter.'
  );

-- Workshop claims need Creator+. Public workshop pages stay open.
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
  if not public.member_meets_tier('creator') then
    return json_build_object('success', false, 'error', 'Creator Membership is required to claim workshop attendance.');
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

revoke all on function public.claim_workshop_attendance(text, date, text) from public;
grant execute on function public.claim_workshop_attendance(text, date, text) to authenticated;

drop policy if exists "Members can claim workshop attendance" on public.workshop_attendance;
create policy "Members can claim workshop attendance"
  on public.workshop_attendance for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'pending'
    and points_awarded = false
    and source = 'claim'
    and public.member_meets_tier('creator')
  );

-- Jobs (Industry+). Public can read published posts.
create table if not exists public.job_posts (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  title text not null,
  company_name text not null,
  description text not null,
  city text,
  contact_method text not null,
  status text not null default 'published',
  created_at timestamptz default now()
);

alter table public.job_posts add column if not exists title text;
alter table public.job_posts add column if not exists company_name text;
alter table public.job_posts add column if not exists description text;
alter table public.job_posts add column if not exists city text;
alter table public.job_posts add column if not exists contact_method text;
alter table public.job_posts add column if not exists status text;
alter table public.job_posts add column if not exists created_at timestamptz default now();

update public.job_posts set status = 'published' where status is null;
alter table public.job_posts alter column status set default 'published';

do $$
begin
  alter table public.job_posts
    add constraint job_posts_status_check
    check (status in ('published', 'closed'));
exception
  when duplicate_object then null;
end
$$;

alter table public.job_posts enable row level security;

drop policy if exists "Published jobs are public" on public.job_posts;
create policy "Published jobs are public"
  on public.job_posts for select
  using (
    status = 'published'
    or profile_id = auth.uid()
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

drop policy if exists "Industry can insert jobs" on public.job_posts;
create policy "Industry can insert jobs"
  on public.job_posts for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'published'
    and public.member_meets_tier('industry')
  );

grant select on public.job_posts to anon, authenticated;
grant insert on public.job_posts to authenticated;

create or replace function public.submit_job_post(
  p_title text,
  p_company_name text,
  p_description text,
  p_city text,
  p_contact_method text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if not public.member_meets_tier('industry') then
    return json_build_object('success', false, 'error', 'Industry / Company is required to post jobs.');
  end if;
  if char_length(trim(coalesce(p_title, ''))) < 2
     or char_length(trim(coalesce(p_company_name, ''))) < 2
     or char_length(trim(coalesce(p_description, ''))) < 8
     or char_length(trim(coalesce(p_contact_method, ''))) < 3 then
    return json_build_object('success', false, 'error', 'Fill in title, company, description, and contact.');
  end if;

  insert into job_posts (
    profile_id, title, company_name, description, city, contact_method, status
  ) values (
    auth.uid(),
    trim(p_title),
    trim(p_company_name),
    trim(p_description),
    nullif(trim(coalesce(p_city, '')), ''),
    trim(p_contact_method),
    'published'
  ) returning id into v_id;

  return json_build_object('success', true, 'id', v_id);
end;
$$;

revoke all on function public.submit_job_post(text, text, text, text, text) from public;
grant execute on function public.submit_job_post(text, text, text, text, text) to authenticated;

-- Vendor / featured company listings (Industry+). Pending until admin approves.
create table if not exists public.member_vendor_listings (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  kind text not null,
  name text not null,
  detail text,
  city text,
  website_url text,
  contact_email text,
  contact_phone text,
  is_hiring boolean not null default false,
  status text not null default 'pending',
  created_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles
);

alter table public.member_vendor_listings add column if not exists kind text;
alter table public.member_vendor_listings add column if not exists name text;
alter table public.member_vendor_listings add column if not exists detail text;
alter table public.member_vendor_listings add column if not exists city text;
alter table public.member_vendor_listings add column if not exists website_url text;
alter table public.member_vendor_listings add column if not exists contact_email text;
alter table public.member_vendor_listings add column if not exists contact_phone text;
alter table public.member_vendor_listings add column if not exists is_hiring boolean not null default false;
alter table public.member_vendor_listings add column if not exists status text;
alter table public.member_vendor_listings add column if not exists created_at timestamptz default now();
alter table public.member_vendor_listings add column if not exists reviewed_at timestamptz;
alter table public.member_vendor_listings add column if not exists reviewed_by uuid;

update public.member_vendor_listings set status = 'pending' where status is null;
alter table public.member_vendor_listings alter column status set default 'pending';

do $$
begin
  alter table public.member_vendor_listings
    add constraint member_vendor_kind_check
    check (kind in ('vendor', 'company'));
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.member_vendor_listings
    add constraint member_vendor_status_check
    check (status in ('pending', 'approved', 'rejected'));
exception
  when duplicate_object then null;
end
$$;

alter table public.member_vendor_listings enable row level security;

drop policy if exists "Approved member vendor listings are public" on public.member_vendor_listings;
create policy "Approved member vendor listings are public"
  on public.member_vendor_listings for select
  using (
    status = 'approved'
    or profile_id = auth.uid()
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

drop policy if exists "Industry can insert vendor listings" on public.member_vendor_listings;
create policy "Industry can insert vendor listings"
  on public.member_vendor_listings for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'pending'
    and public.member_meets_tier('industry')
  );

grant select on public.member_vendor_listings to anon, authenticated;
grant insert on public.member_vendor_listings to authenticated;

create or replace function public.submit_member_vendor_listing(
  p_kind text,
  p_name text,
  p_detail text,
  p_city text,
  p_website_url text,
  p_contact_email text,
  p_contact_phone text,
  p_is_hiring boolean
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if not public.member_meets_tier('industry') then
    return json_build_object('success', false, 'error', 'Industry / Company is required to post vendor listings.');
  end if;
  if p_kind not in ('vendor', 'company') then
    return json_build_object('success', false, 'error', 'Choose vendor or company.');
  end if;
  if char_length(trim(coalesce(p_name, ''))) < 2 then
    return json_build_object('success', false, 'error', 'Name is required.');
  end if;

  insert into member_vendor_listings (
    profile_id, kind, name, detail, city, website_url, contact_email, contact_phone, is_hiring, status
  ) values (
    auth.uid(),
    p_kind,
    trim(p_name),
    nullif(trim(coalesce(p_detail, '')), ''),
    nullif(trim(coalesce(p_city, '')), ''),
    nullif(trim(coalesce(p_website_url, '')), ''),
    nullif(trim(coalesce(p_contact_email, '')), ''),
    nullif(trim(coalesce(p_contact_phone, '')), ''),
    coalesce(p_is_hiring, false),
    'pending'
  ) returning id into v_id;

  return json_build_object('success', true, 'id', v_id);
end;
$$;

create or replace function public.admin_set_member_vendor_listing_status(p_id uuid, p_status text)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and coalesce(is_admin, false) = true) then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if p_status not in ('approved', 'rejected') then
    return json_build_object('success', false, 'error', 'Unknown status');
  end if;
  if not exists (select 1 from member_vendor_listings where id = p_id) then
    return json_build_object('success', false, 'error', 'Not found');
  end if;

  update member_vendor_listings
    set status = p_status, reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_id;

  return json_build_object('success', true, 'status', p_status);
end;
$$;

drop function if exists public.get_pending_member_vendor_listings();

create or replace function public.get_pending_member_vendor_listings()
returns table (
  id uuid,
  profile_id uuid,
  kind text,
  name text,
  detail text,
  city text,
  website_url text,
  contact_email text,
  contact_phone text,
  is_hiring boolean,
  created_at timestamptz,
  full_name text,
  email text
)
language sql
security definer
set search_path = public
as $$
  select
    l.id,
    l.profile_id,
    l.kind,
    l.name,
    l.detail,
    l.city,
    l.website_url,
    l.contact_email,
    l.contact_phone,
    l.is_hiring,
    l.created_at,
    p.full_name,
    p.email
  from member_vendor_listings l
  join profiles p on p.id = l.profile_id
  where l.status = 'pending'
    and exists (select 1 from profiles x where x.id = auth.uid() and coalesce(x.is_admin, false) = true)
  order by l.created_at asc;
$$;

revoke all on function public.submit_member_vendor_listing(text, text, text, text, text, text, text, boolean) from public;
revoke all on function public.admin_set_member_vendor_listing_status(uuid, text) from public;
revoke all on function public.get_pending_member_vendor_listings() from public;
grant execute on function public.submit_member_vendor_listing(text, text, text, text, text, text, text, boolean) to authenticated;
grant execute on function public.admin_set_member_vendor_listing_status(uuid, text) to authenticated;
grant execute on function public.get_pending_member_vendor_listings() to authenticated;

-- Directory: basic listing for Free; richer fields for Creator+; talent contacts for Industry viewers.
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
  membership_tier text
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
      ) then p.email
      else null
    end,
    case
      when p.show_phone and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.phone
      else null
    end,
    case when p.show_location then p.location else null end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_portfolio then p.demo_reel_url
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_social then p.social_url
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_bio then p.bio
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_availability then p.availability
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') then p.points
      else 0
    end,
    case
      when p.membership_tier in ('creator', 'industry') then p.total_verified_hours
      else 0
    end,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false),
    coalesce(p.membership_tier, 'free')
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
  membership_tier text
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
      ) then p.email
      else null
    end,
    case
      when p.show_phone and (
        public.member_meets_tier('industry')
        or public.current_user_is_admin()
        or p.id = auth.uid()
      ) then p.phone
      else null
    end,
    case when p.show_location then p.location else null end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_portfolio then p.demo_reel_url
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_social then p.social_url
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_bio then p.bio
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') and p.show_availability then p.availability
      else null
    end,
    case
      when p.membership_tier in ('creator', 'industry') then p.points
      else 0
    end,
    case
      when p.membership_tier in ('creator', 'industry') then p.total_verified_hours
      else 0
    end,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false),
    coalesce(p.membership_tier, 'free')
  from public.profiles p
  where p.id = p_id
    and p.is_approved = true
    and p.show_in_directory = true;
$$;

revoke all on function public.get_public_profiles() from public;
revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profiles() to anon, authenticated;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;
