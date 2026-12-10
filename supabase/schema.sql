-- SpectorStudios Database Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Member roles enum
create type member_role as enum (
  'director',
  'producer',
  'first_ad',
  'editor',
  'cinematographer',
  'actor',
  'production_designer',
  'sound',
  'writer',
  'hair_makeup',
  'other'
);

-- Member profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  role member_role default 'other',
  bio text,
  demo_reel_url text,
  total_verified_hours integer default 0,
  points integer default 0,
  avatar_url text,
  location text,
  phone text,
  is_partner boolean default false not null,
  is_donor boolean default false not null,
  is_sponsor boolean default false not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  is_approved boolean default false
);

-- Certifications (completed training modules)
create table public.certifications (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  module_name text not null,
  certificate_url text,
  completed_at timestamptz default now(),
  verified boolean default false
);

-- Verified hours (from call sheets / deal memos)
create table public.verified_hours (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  production_name text,
  department text,
  hours_worked numeric not null,
  document_url text,
  verified boolean default false,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.certifications enable row level security;
alter table public.verified_hours enable row level security;

-- Profiles: anyone can read approved profiles; users can update their own
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (is_approved = true or id = auth.uid());

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Certifications: users manage their own
create policy "Users can view own certifications"
  on public.certifications for select
  using (auth.uid() = profile_id);

create policy "Users can insert own certifications"
  on public.certifications for insert
  with check (auth.uid() = profile_id);

-- Verified hours: users manage their own
create policy "Users can view own verified hours"
  on public.verified_hours for select
  using (auth.uid() = profile_id);

create policy "Users can insert own verified hours"
  on public.verified_hours for insert
  with check (auth.uid() = profile_id);

-- Create profile on signup (role + partner / donor from auth metadata)
create or replace function public.handle_new_user()
returns trigger as $$
declare
  meta_role text := new.raw_user_meta_data->>'role';
  valid_roles text[] := array[
    'director','producer','first_ad','editor','cinematographer','actor',
    'production_designer','sound','other','writer','hair_makeup'
  ]::text[];
begin
  insert into public.profiles (id, email, full_name, role, is_partner, is_donor, is_sponsor)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    case
      when meta_role is not null and meta_role = any(valid_roles) then meta_role::public.member_role
      else 'other'::public.member_role
    end,
    coalesce((new.raw_user_meta_data->>'is_partner')::boolean, false),
    coalesce((new.raw_user_meta_data->>'is_donor')::boolean, false),
    coalesce((new.raw_user_meta_data->>'is_sponsor')::boolean, false)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
