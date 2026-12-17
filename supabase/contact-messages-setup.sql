-- Contact form inbox: public submit, admin reads on /admin.
-- Run in Supabase SQL Editor after admin-setup.sql (profiles.is_admin).
-- Safe to run again. Ends with schema reload so PostgREST sees the table.

create table if not exists public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  message text not null check (char_length(message) <= 150 and char_length(trim(message)) >= 1),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can insert contact" on public.contact_messages;
create policy "Anyone can insert contact"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read contact" on public.contact_messages;
create policy "Admins can read contact"
  on public.contact_messages
  for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and coalesce(p.is_admin, false) = true
    )
  );

grant usage on schema public to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;

create or replace function public.submit_contact_message(p_email text, p_message text)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  insert into public.contact_messages (email, message)
  values (btrim(p_email), btrim(p_message));
end;
$$;

revoke all on function public.submit_contact_message(text, text) from public;
grant execute on function public.submit_contact_message(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
