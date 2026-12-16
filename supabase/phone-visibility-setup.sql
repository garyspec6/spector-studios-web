-- Phone stays off public profiles unless the member turns on Show on my profile.
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Fills a missing show_phone column, default off. Null values become false.
-- Existing true values (explicit opt in) are left as is.
-- Directory RPCs already return phone only when show_phone is true and the
-- viewer is Industry, admin, or the profile owner. Re-run
-- directory-member-points-setup.sql if an older get_public_profiles is still live.
-- Run after profile-visibility-setup.sql. Safe to run again.
-- The live site works before this file is run.

alter table public.profiles add column if not exists show_phone boolean;

update public.profiles set show_phone = false where show_phone is null;

alter table public.profiles alter column show_phone set default false;
alter table public.profiles alter column show_phone set not null;
