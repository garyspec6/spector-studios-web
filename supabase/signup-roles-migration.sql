-- Optional: 1st AD role plus sponsor flag.
-- Run in the Supabase SQL Editor after schema.sql / profile-fields-migration.sql.

do $$ begin
  alter type public.member_role add value 'first_ad';
exception when duplicate_object then null;
end $$;

alter table public.profiles add column if not exists is_sponsor boolean default false not null;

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
