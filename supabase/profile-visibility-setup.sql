-- Per-field profile visibility (directory master toggle plus show/hide for personal details)
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run in SQL Editor after schema and admin-setup.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists social_url text;
alter table public.profiles add column if not exists availability text;
alter table public.profiles add column if not exists show_in_directory boolean;
alter table public.profiles add column if not exists show_email boolean;
alter table public.profiles add column if not exists show_phone boolean;
alter table public.profiles add column if not exists show_location boolean;
alter table public.profiles add column if not exists show_portfolio boolean;
alter table public.profiles add column if not exists show_social boolean;
alter table public.profiles add column if not exists show_bio boolean;
alter table public.profiles add column if not exists show_availability boolean;

update public.profiles set show_in_directory = true where show_in_directory is null;
update public.profiles set show_email = false where show_email is null;
update public.profiles set show_phone = false where show_phone is null;
update public.profiles set show_location = false where show_location is null;
update public.profiles set show_portfolio = false where show_portfolio is null;
update public.profiles set show_social = false where show_social is null;
update public.profiles set show_bio = true where show_bio is null;
update public.profiles set show_availability = false where show_availability is null;

alter table public.profiles alter column show_in_directory set default true;
alter table public.profiles alter column show_email set default false;
alter table public.profiles alter column show_phone set default false;
alter table public.profiles alter column show_location set default false;
alter table public.profiles alter column show_portfolio set default false;
alter table public.profiles alter column show_social set default false;
alter table public.profiles alter column show_bio set default true;
alter table public.profiles alter column show_availability set default false;

alter table public.profiles alter column show_in_directory set not null;
alter table public.profiles alter column show_email set not null;
alter table public.profiles alter column show_phone set not null;
alter table public.profiles alter column show_location set not null;
alter table public.profiles alter column show_portfolio set not null;
alter table public.profiles alter column show_social set not null;
alter table public.profiles alter column show_bio set not null;
alter table public.profiles alter column show_availability set not null;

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

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (id = auth.uid());

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles for select
  using (public.current_user_is_admin());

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
  is_sponsor boolean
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
    case when p.show_email then p.email else null end,
    case when p.show_phone then p.phone else null end,
    case when p.show_location then p.location else null end,
    case when p.show_portfolio then p.demo_reel_url else null end,
    case when p.show_social then p.social_url else null end,
    case when p.show_bio then p.bio else null end,
    case when p.show_availability then p.availability else null end,
    p.points,
    p.total_verified_hours,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false)
  from public.profiles p
  where p.is_approved = true
    and p.show_in_directory = true
  order by p.points desc, p.full_name asc;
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
  is_sponsor boolean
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
    case when p.show_email then p.email else null end,
    case when p.show_phone then p.phone else null end,
    case when p.show_location then p.location else null end,
    case when p.show_portfolio then p.demo_reel_url else null end,
    case when p.show_social then p.social_url else null end,
    case when p.show_bio then p.bio else null end,
    case when p.show_availability then p.availability else null end,
    p.points,
    p.total_verified_hours,
    p.is_partner,
    p.is_donor,
    coalesce(p.is_sponsor, false)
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
begin
  if meta_role is not null and meta_role = any(valid_roles) then
    chosen_role := meta_role::public.member_role;
  else
    chosen_role := 'other'::public.member_role;
  end if;

  insert into public.profiles (
    id, email, full_name, role, demo_reel_url, social_url, availability,
    is_partner, is_donor, is_sponsor,
    show_in_directory, show_email, show_phone, show_location,
    show_portfolio, show_social, show_bio, show_availability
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
    coalesce((new.raw_user_meta_data->>'show_availability')::boolean, false)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
