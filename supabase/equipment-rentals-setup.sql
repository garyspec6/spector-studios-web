-- Member equipment listings (pending until admin approves, signed waiver required)
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run in SQL Editor after schema and admin-setup.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;

create table if not exists public.member_equipment_listings (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles on delete cascade not null,
  title text not null,
  category text not null,
  description text not null,
  daily_price numeric not null,
  city text not null,
  contact_method text not null,
  photo_path text,
  status text not null default 'pending',
  waiver_text text not null,
  waiver_name text not null,
  waiver_signed_at timestamptz not null default now(),
  created_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles
);

alter table public.member_equipment_listings add column if not exists title text;
alter table public.member_equipment_listings add column if not exists category text;
alter table public.member_equipment_listings add column if not exists description text;
alter table public.member_equipment_listings add column if not exists daily_price numeric;
alter table public.member_equipment_listings add column if not exists city text;
alter table public.member_equipment_listings add column if not exists contact_method text;
alter table public.member_equipment_listings add column if not exists photo_path text;
alter table public.member_equipment_listings add column if not exists status text;
alter table public.member_equipment_listings add column if not exists waiver_text text;
alter table public.member_equipment_listings add column if not exists waiver_name text;
alter table public.member_equipment_listings add column if not exists waiver_signed_at timestamptz;
alter table public.member_equipment_listings add column if not exists created_at timestamptz default now();
alter table public.member_equipment_listings add column if not exists reviewed_at timestamptz;
alter table public.member_equipment_listings add column if not exists reviewed_by uuid;

update public.member_equipment_listings set status = 'pending' where status is null;
alter table public.member_equipment_listings alter column status set default 'pending';

do $$
begin
  alter table public.member_equipment_listings
    add constraint member_equipment_status_check
    check (status in ('pending', 'approved', 'rejected'));
exception
  when duplicate_object then null;
end
$$;

alter table public.member_equipment_listings enable row level security;

drop policy if exists "Approved member equipment is public" on public.member_equipment_listings;
create policy "Approved member equipment is public"
  on public.member_equipment_listings for select
  using (
    status = 'approved'
    or profile_id = auth.uid()
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

drop policy if exists "Members can insert pending equipment" on public.member_equipment_listings;
create policy "Members can insert pending equipment"
  on public.member_equipment_listings for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and status = 'pending'
    and char_length(trim(waiver_name)) >= 2
    and waiver_text = 'I have read this waiver. I understand and agree that Spector Studios is not liable for any damage, loss, or theft of equipment listed or rented through this website. I list this equipment at my own risk. I am responsible for my own insurance, agreements, and any dispute with a renter.'
  );

grant select on public.member_equipment_listings to anon, authenticated;
grant insert on public.member_equipment_listings to authenticated;

insert into storage.buckets (id, name, public)
values ('equipment-photos', 'equipment-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Members can upload equipment photos" on storage.objects;
create policy "Members can upload equipment photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'equipment-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Equipment photos are publicly readable" on storage.objects;
create policy "Equipment photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'equipment-photos');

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

create or replace function public.admin_set_member_equipment_status(p_id uuid, p_status text)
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
  if not exists (select 1 from member_equipment_listings where id = p_id) then
    return json_build_object('success', false, 'error', 'Not found');
  end if;

  update member_equipment_listings
    set status = p_status, reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_id;

  return json_build_object('success', true, 'status', p_status);
end;
$$;

drop function if exists public.get_pending_member_equipment();

create or replace function public.get_pending_member_equipment()
returns table (
  id uuid,
  profile_id uuid,
  title text,
  category text,
  description text,
  daily_price numeric,
  city text,
  contact_method text,
  photo_path text,
  waiver_name text,
  waiver_signed_at timestamptz,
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
    l.title,
    l.category,
    l.description,
    l.daily_price,
    l.city,
    l.contact_method,
    l.photo_path,
    l.waiver_name,
    l.waiver_signed_at,
    l.created_at,
    p.full_name,
    p.email
  from member_equipment_listings l
  join profiles p on p.id = l.profile_id
  where l.status = 'pending'
    and exists (select 1 from profiles x where x.id = auth.uid() and coalesce(x.is_admin, false) = true)
  order by l.created_at asc;
$$;

revoke all on function public.submit_member_equipment(text, text, text, numeric, text, text, text, text, boolean) from public;
revoke all on function public.admin_set_member_equipment_status(uuid, text) from public;
revoke all on function public.get_pending_member_equipment() from public;
grant execute on function public.submit_member_equipment(text, text, text, numeric, text, text, text, text, boolean) to authenticated;
grant execute on function public.admin_set_member_equipment_status(uuid, text) to authenticated;
grant execute on function public.get_pending_member_equipment() to authenticated;
