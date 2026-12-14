-- Stripe membership subscriptions: customer and subscription ids on profiles
-- Idempotent. Safe on the live project. Does not drop tables or delete rows.
-- Run in SQL Editor after schema and call-sheets-hours-setup (membership_tier).

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists membership_tier text;
alter table public.profiles alter column membership_tier set default 'free';
update public.profiles set membership_tier = 'free' where membership_tier is null;

alter table public.profiles add column if not exists stripe_customer_id text;
alter table public.profiles add column if not exists stripe_subscription_id text;

do $$
begin
  alter table public.profiles
    add constraint profiles_membership_tier_check
    check (membership_tier in ('free', 'creator', 'industry'));
exception
  when duplicate_object then null;
end
$$;

create unique index if not exists profiles_stripe_customer_id_key
  on public.profiles (stripe_customer_id)
  where stripe_customer_id is not null;

create unique index if not exists profiles_stripe_subscription_id_key
  on public.profiles (stripe_subscription_id)
  where stripe_subscription_id is not null;

-- Members cannot set their own plan or Stripe ids. Service role (webhook) has no auth.uid().
create or replace function public.protect_membership_tier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op <> 'UPDATE' then
    return new;
  end if;
  if auth.uid() is null then
    return new;
  end if;
  if exists (
    select 1 from public.profiles
    where id = auth.uid() and coalesce(is_admin, false) = true
  ) then
    return new;
  end if;
  new.membership_tier := old.membership_tier;
  new.stripe_customer_id := old.stripe_customer_id;
  new.stripe_subscription_id := old.stripe_subscription_id;
  return new;
end;
$$;

drop trigger if exists protect_membership_tier on public.profiles;
create trigger protect_membership_tier
  before update on public.profiles
  for each row execute procedure public.protect_membership_tier();
