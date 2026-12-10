-- Upcoming workshop dates for the public calendar at /workshops.
-- Run in the Supabase SQL editor. Leave the table empty until a date is confirmed.

create table if not exists public.workshop_events (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  date date not null,
  end_date date,
  location text,
  href text,
  created_at timestamptz default now()
);

alter table public.workshop_events enable row level security;

drop policy if exists "Workshop events are publicly readable" on public.workshop_events;
create policy "Workshop events are publicly readable"
  on public.workshop_events for select
  using (true);

-- Example (do not run until you have a real date):
-- insert into public.workshop_events (title, date, location, href)
-- values ('Locked In', '2027-03-01', 'Toronto, ON', '/workshops/locked-in');
