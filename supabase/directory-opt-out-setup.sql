-- Directory opt-out. Setup order step 28: docs/directory-opt-out-setup.sql
-- Reuses profiles.show_in_directory from profile-visibility-setup.sql (step 13).
-- Members uncheck "Show me in the member directory" at signup or on /profile.
-- Public directory RPCs already require this flag. This file only guarantees
-- the column exists. Idempotent. Safe to run again. Skip if step 13 already ran.

alter table public.profiles add column if not exists show_in_directory boolean;

update public.profiles
set show_in_directory = true
where show_in_directory is null;

alter table public.profiles alter column show_in_directory set default true;

do $$
begin
  alter table public.profiles alter column show_in_directory set not null;
exception
  when others then null;
end
$$;
