-- Profile expansion: roles (writer, HMU), phone, partner / donor flags
-- Run once in Supabase SQL Editor (after schema.sql / admin-setup.sql as needed)

-- New crew roles — skip errors if values already exist (re-run safe)
do $$ begin
  alter type public.member_role add value 'writer';
exception when duplicate_object then null;
end $$;

do $$ begin
  alter type public.member_role add value 'hair_makeup';
exception when duplicate_object then null;
end $$;

alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists is_partner boolean default false not null;
alter table public.profiles add column if not exists is_donor boolean default false not null;

-- Signup metadata: full_name, role, is_partner, is_donor
create or replace function public.handle_new_user()
returns trigger as $$
declare
  meta_role text := new.raw_user_meta_data->>'role';
  valid_roles text[] := array[
    'director','producer','editor','cinematographer','actor',
    'production_designer','sound','other','writer','hair_makeup'
  ]::text[];
begin
  insert into public.profiles (id, email, full_name, role, is_partner, is_donor)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    case
      when meta_role is not null and meta_role = any(valid_roles) then meta_role::public.member_role
      else 'other'::public.member_role
    end,
    coalesce((new.raw_user_meta_data->>'is_partner')::boolean, false),
    coalesce((new.raw_user_meta_data->>'is_donor')::boolean, false)
  );
  return new;
end;
$$ language plpgsql security definer;
