-- Temporary: approved members may use all Tier 3 (Industry) resources
-- until Stripe is connected.
-- This is member access only. It does not set is_admin.
-- Does not change each member's saved membership_tier.
-- Idempotent. Safe to run again. Run after platform-settings-setup.sql
-- and member-moderation-setup.sql. The live site UI works before this
-- file is run; RLS for jobs, hours, and similar still needs this function.

-- REVERT (after Stripe is connected):
--   1. On /admin, Platform settings, turn off "Open highest Tier for approved members".
--   or run:
--      update public.platform_settings
--        set open_highest_tier = false, updated_at = now()
--        where id = 1;
--   2. Saved plans on profiles.membership_tier are unchanged. No other SQL needed.

alter table public.platform_settings
  add column if not exists open_highest_tier boolean;

update public.platform_settings
set open_highest_tier = coalesce(open_highest_tier, true)
where id = 1;

alter table public.platform_settings
  alter column open_highest_tier set default true;

update public.platform_settings
set open_highest_tier = true
where id = 1 and open_highest_tier is null;

alter table public.platform_settings
  alter column open_highest_tier set not null;

create or replace function public.open_highest_tier()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select s.open_highest_tier from public.platform_settings s where s.id = 1),
    false
  );
$$;

create or replace function public.member_meets_tier(p_min text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and (
        coalesce(p.is_admin, false) = true
        or (
          coalesce(
            nullif(btrim(p.account_status), ''),
            case when p.is_approved then 'approved' else 'pending' end
          ) = 'approved'
          and (
            coalesce(
              (select s.open_highest_tier from public.platform_settings s where s.id = 1),
              false
            )
            or (
              case coalesce(p.membership_tier, 'free')
                when 'industry' then 2
                when 'creator' then 1
                else 0
              end
              >=
              case coalesce(p_min, 'free')
                when 'industry' then 2
                when 'creator' then 1
                else 0
              end
            )
          )
        )
      )
  );
$$;

revoke all on function public.open_highest_tier() from public;
revoke all on function public.member_meets_tier(text) from public;
grant execute on function public.open_highest_tier() to anon, authenticated;
grant execute on function public.member_meets_tier(text) to anon, authenticated;
