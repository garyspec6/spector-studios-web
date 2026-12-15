-- Member moderation: reject pending signups, suspend (kick), reinstate, delete.
-- Idempotent. Safe to run again. Does not drop member rows except via admin_delete_member.
-- Run after admin-setup.sql. Recreates get_admin_members with extra status columns.
-- The live site works before this file is run.

create extension if not exists "uuid-ossp";

alter table public.profiles add column if not exists is_admin boolean default false not null;
alter table public.profiles add column if not exists is_approved boolean default false not null;
alter table public.profiles add column if not exists account_status text;
alter table public.profiles add column if not exists account_status_reason text;
alter table public.profiles add column if not exists account_status_at timestamptz;

update public.profiles
set account_status = case when is_approved then 'approved' else 'pending' end
where account_status is null or btrim(account_status) = '';

alter table public.profiles alter column account_status set default 'pending';

do $$
begin
  alter table public.profiles
    add constraint profiles_account_status_check
    check (account_status in ('pending', 'approved', 'rejected', 'suspended'));
exception
  when duplicate_object then null;
end
$$;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

revoke all on function public.current_user_is_admin() from public;
grant execute on function public.current_user_is_admin() to authenticated, anon;

create or replace function public.member_account_status()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select coalesce(
        nullif(btrim(account_status), ''),
        case when is_approved then 'approved' else 'pending' end
      )
      from public.profiles
      where id = auth.uid()
    ),
    'pending'
  );
$$;

revoke all on function public.member_account_status() from public;
grant execute on function public.member_account_status() to authenticated, anon;

-- Pending and approved members may edit their own profile. Rejected and suspended may not.
create or replace function public.member_can_use_account()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and (
        coalesce(is_admin, false) = true
        or coalesce(
          nullif(btrim(account_status), ''),
          case when is_approved then 'approved' else 'pending' end
        ) in ('pending', 'approved')
      )
  );
$$;

revoke all on function public.member_can_use_account() from public;
grant execute on function public.member_can_use_account() to authenticated, anon;

create or replace function public.member_meets_tier(p_min text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and (
        coalesce(is_admin, false) = true
        or (
          coalesce(
            nullif(btrim(account_status), ''),
            case when is_approved then 'approved' else 'pending' end
          ) = 'approved'
          and (
            case coalesce(membership_tier, 'free')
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
  );
$$;

revoke all on function public.member_meets_tier(text) from public;
grant execute on function public.member_meets_tier(text) to authenticated, anon;

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id and public.member_can_use_account())
  with check (auth.uid() = id and public.member_can_use_account());

do $$
begin
  if to_regclass('public.community_posts') is null then
    return;
  end if;
  execute 'drop policy if exists "Members can insert own community posts" on public.community_posts';
  execute $p$
    create policy "Members can insert own community posts"
      on public.community_posts
      for insert
      with check (auth.uid() = author_id and public.member_can_use_account())
  $p$;
end
$$;

create or replace function public.admin_moderation_guard(p_target uuid)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_admin boolean;
  v_target_admin boolean;
begin
  if auth.uid() is null then
    return json_build_object('ok', false, 'error', 'Not signed in');
  end if;
  select coalesce(is_admin, false) into v_admin from public.profiles where id = auth.uid();
  if not coalesce(v_admin, false) then
    return json_build_object('ok', false, 'error', 'Admin only');
  end if;
  if p_target is null then
    return json_build_object('ok', false, 'error', 'Member not found');
  end if;
  if p_target = auth.uid() then
    return json_build_object('ok', false, 'error', 'You cannot change your own account this way.');
  end if;
  select coalesce(is_admin, false) into v_target_admin from public.profiles where id = p_target;
  if not found then
    return json_build_object('ok', false, 'error', 'Member not found');
  end if;
  if v_target_admin then
    return json_build_object('ok', false, 'error', 'You cannot change another administrator this way.');
  end if;
  return json_build_object('ok', true);
end;
$$;

revoke all on function public.admin_moderation_guard(uuid) from public;
grant execute on function public.admin_moderation_guard(uuid) to authenticated;

create or replace function public.admin_approve_profile(p_profile_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guard json;
begin
  v_guard := public.admin_moderation_guard(p_profile_id);
  if coalesce(v_guard->>'ok', 'false') <> 'true' then
    return json_build_object('success', false, 'error', v_guard->>'error');
  end if;
  update public.profiles
  set
    is_approved = true,
    account_status = 'approved',
    account_status_reason = null,
    account_status_at = now(),
    updated_at = now()
  where id = p_profile_id;
  if not found then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_approve_profile(uuid) from public;
grant execute on function public.admin_approve_profile(uuid) to authenticated;

create or replace function public.admin_reject_profile(p_profile_id uuid, p_reason text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guard json;
begin
  v_guard := public.admin_moderation_guard(p_profile_id);
  if coalesce(v_guard->>'ok', 'false') <> 'true' then
    return json_build_object('success', false, 'error', v_guard->>'error');
  end if;
  update public.profiles
  set
    is_approved = false,
    account_status = 'rejected',
    account_status_reason = nullif(btrim(coalesce(p_reason, '')), ''),
    account_status_at = now(),
    updated_at = now()
  where id = p_profile_id;
  if not found then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_reject_profile(uuid, text) from public;
grant execute on function public.admin_reject_profile(uuid, text) to authenticated;

create or replace function public.admin_suspend_member(p_profile_id uuid, p_reason text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guard json;
begin
  v_guard := public.admin_moderation_guard(p_profile_id);
  if coalesce(v_guard->>'ok', 'false') <> 'true' then
    return json_build_object('success', false, 'error', v_guard->>'error');
  end if;
  update public.profiles
  set
    is_approved = false,
    account_status = 'suspended',
    account_status_reason = nullif(btrim(coalesce(p_reason, '')), ''),
    account_status_at = now(),
    updated_at = now()
  where id = p_profile_id;
  if not found then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_suspend_member(uuid, text) from public;
grant execute on function public.admin_suspend_member(uuid, text) to authenticated;

create or replace function public.admin_reinstate_member(p_profile_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  return public.admin_approve_profile(p_profile_id);
end;
$$;

revoke all on function public.admin_reinstate_member(uuid) from public;
grant execute on function public.admin_reinstate_member(uuid) to authenticated;

create or replace function public.admin_delete_member(p_profile_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guard json;
begin
  v_guard := public.admin_moderation_guard(p_profile_id);
  if coalesce(v_guard->>'ok', 'false') <> 'true' then
    return json_build_object('success', false, 'error', v_guard->>'error');
  end if;
  delete from public.profiles where id = p_profile_id;
  if not found then
    return json_build_object('success', false, 'error', 'Member not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_delete_member(uuid) from public;
grant execute on function public.admin_delete_member(uuid) to authenticated;

create or replace function public.get_pending_profiles()
returns setof public.profiles
language sql
security definer
set search_path = public
as $$
  select *
  from public.profiles
  where public.current_user_is_admin()
    and coalesce(
      nullif(btrim(account_status), ''),
      case when is_approved then 'approved' else 'pending' end
    ) = 'pending'
  order by created_at desc;
$$;

revoke all on function public.get_pending_profiles() from public;
grant execute on function public.get_pending_profiles() to authenticated;

drop function if exists public.get_admin_members(text);
drop function if exists public.get_admin_member(uuid);

create or replace function public.get_admin_members(p_search text default null)
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  location text,
  role public.member_role,
  bio text,
  demo_reel_url text,
  social_url text,
  availability text,
  membership_tier text,
  created_at timestamptz,
  accepted_legal_at timestamptz,
  is_approved boolean,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  is_admin boolean,
  account_status text,
  account_status_reason text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.location,
    p.role,
    p.bio,
    p.demo_reel_url,
    p.social_url,
    p.availability,
    coalesce(p.membership_tier, 'free'),
    p.created_at,
    p.accepted_legal_at,
    p.is_approved,
    p.age_band,
    p.ethnicity_backgrounds,
    p.ethnicity_other,
    p.gender_identity,
    p.gender_other,
    p.newcomer_status,
    p.business_owner_status,
    coalesce(p.is_admin, false),
    coalesce(
      nullif(btrim(p.account_status), ''),
      case when p.is_approved then 'approved' else 'pending' end
    ),
    p.account_status_reason
  from public.profiles p
  where public.current_user_is_admin()
    and (
      p_search is null
      or btrim(p_search) = ''
      or p.full_name ilike '%' || btrim(p_search) || '%'
      or p.email ilike '%' || btrim(p_search) || '%'
    )
  order by p.created_at desc;
$$;

create or replace function public.get_admin_member(p_id uuid)
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  location text,
  role public.member_role,
  bio text,
  demo_reel_url text,
  social_url text,
  availability text,
  membership_tier text,
  created_at timestamptz,
  accepted_legal_at timestamptz,
  is_approved boolean,
  age_band text,
  ethnicity_backgrounds text[],
  ethnicity_other text,
  gender_identity text,
  gender_other text,
  newcomer_status text,
  business_owner_status text,
  is_admin boolean,
  account_status text,
  account_status_reason text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.location,
    p.role,
    p.bio,
    p.demo_reel_url,
    p.social_url,
    p.availability,
    coalesce(p.membership_tier, 'free'),
    p.created_at,
    p.accepted_legal_at,
    p.is_approved,
    p.age_band,
    p.ethnicity_backgrounds,
    p.ethnicity_other,
    p.gender_identity,
    p.gender_other,
    p.newcomer_status,
    p.business_owner_status,
    coalesce(p.is_admin, false),
    coalesce(
      nullif(btrim(p.account_status), ''),
      case when p.is_approved then 'approved' else 'pending' end
    ),
    p.account_status_reason
  from public.profiles p
  where p.id = p_id
    and public.current_user_is_admin();
$$;

revoke all on function public.get_admin_members(text) from public;
revoke all on function public.get_admin_member(uuid) from public;
grant execute on function public.get_admin_members(text) to authenticated;
grant execute on function public.get_admin_member(uuid) to authenticated;
