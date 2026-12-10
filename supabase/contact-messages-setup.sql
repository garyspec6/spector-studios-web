-- Contact form messages (public submit -> admin reads in dashboard)
-- Run in Supabase SQL Editor after profiles.is_admin exists (see admin-setup.sql)

create table if not exists public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  message text not null check (char_length(message) <= 150 and char_length(trim(message)) >= 1),
  created_at timestamptz default now()
);

create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can insert contact" on public.contact_messages;
create policy "Anyone can insert contact"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "Admins can read contact" on public.contact_messages;
create policy "Admins can read contact"
  on public.contact_messages for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and coalesce(p.is_admin, false) = true
    )
  );

grant usage on schema public to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;
