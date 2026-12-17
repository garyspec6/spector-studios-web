-- Platform-wide admin toggles (single row)
-- Run in Supabase SQL Editor after admin-setup.sql (profiles.is_admin must exist)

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

insert into public.platform_settings (id)
values (1)
on conflict (id) do nothing;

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

notify pgrst, 'reload schema';
