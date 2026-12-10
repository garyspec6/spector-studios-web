-- Equipment & Vendors setup
-- Run in Supabase SQL Editor

create extension if not exists "uuid-ossp";

create table if not exists public.equipment_rentals (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  category text,
  city text,
  website_url text,
  contact_email text,
  contact_phone text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.vendor_listings (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  service_type text,
  city text,
  website_url text,
  contact_email text,
  contact_phone text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.production_companies (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  focus_area text,
  city text,
  website_url text,
  contact_email text,
  contact_phone text,
  is_hiring boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.equipment_rentals enable row level security;
alter table public.vendor_listings enable row level security;
alter table public.production_companies enable row level security;

drop policy if exists "Public can read active equipment rentals" on public.equipment_rentals;
create policy "Public can read active equipment rentals"
  on public.equipment_rentals for select
  using (is_active = true);

drop policy if exists "Public can read active vendors" on public.vendor_listings;
create policy "Public can read active vendors"
  on public.vendor_listings for select
  using (is_active = true);

drop policy if exists "Public can read active production companies" on public.production_companies;
create policy "Public can read active production companies"
  on public.production_companies for select
  using (is_active = true);

insert into public.equipment_rentals (name, category, city, website_url, contact_email, contact_phone)
select
  'Northlight Camera Rentals',
  'Camera and lens packages',
  'Toronto',
  'https://example.com',
  'bookings@example.com',
  '416-555-0101'
where not exists (
  select 1 from public.equipment_rentals where name = 'Northlight Camera Rentals'
);

insert into public.vendor_listings (name, service_type, city, website_url, contact_email, contact_phone)
select
  'Slate & Stitch Wardrobe',
  'Wardrobe and costume services',
  'Toronto',
  'https://example.com',
  'hello@example.com',
  '416-555-0102'
where not exists (
  select 1 from public.vendor_listings where name = 'Slate & Stitch Wardrobe'
);

insert into public.production_companies (name, focus_area, city, website_url, contact_email, contact_phone, is_hiring)
select
  'Spector Studios',
  'Film training, production, and career development',
  null,
  'https://www.linkedin.com/company/spectorstudiosproductions/',
  null,
  null,
  false
where not exists (
  select 1 from public.production_companies where name = 'Spector Studios'
);

insert into public.production_companies (name, focus_area, city, website_url, contact_email, contact_phone, is_hiring)
select
  'Blue Frame Productions',
  'Commercial and branded content',
  'Vancouver',
  'https://example.com',
  'careers@example.com',
  '604-555-0103',
  true
where not exists (
  select 1 from public.production_companies where name = 'Blue Frame Productions'
);
