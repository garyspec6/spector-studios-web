-- Members can add Donor or Partner on /profile with the same codes as signup.
-- Setup order step 36: docs/profile-apply-signup-code-setup.sql
-- Recreates apply_signup_code so a valid code adds that listing without
-- clearing the other badge. lookup_signup_code is unchanged.
-- Skip if you re-run an updated docs/signup-codes-setup.sql that already
-- includes this. Safe to run again. Run after signup-codes-setup (step 24).
-- The live /profile code field shows before this file is run; apply needs
-- apply_signup_code from step 24 or this file.

create or replace function public.apply_signup_code(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_donor boolean;
  v_partner boolean;
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if to_regprocedure('public.signup_kind_from_code(text)') is null then
    return json_build_object('success', false, 'error', 'Codes are setting up');
  end if;
  v_kind := public.signup_kind_from_code(p_code);
  if v_kind is null then
    return json_build_object('success', false, 'error', 'That code is not valid');
  end if;
  perform set_config('spector.allow_badge_update', '1', true);
  update public.profiles
    set
      is_partner = is_partner or (v_kind = 'partner'),
      is_donor = is_donor or (v_kind = 'donor'),
      updated_at = now()
    where id = auth.uid()
    returning is_donor, is_partner into v_donor, v_partner;
  if not found then
    return json_build_object('success', false, 'error', 'Profile not found');
  end if;
  return json_build_object(
    'success', true,
    'kind', v_kind,
    'is_donor', v_donor,
    'is_partner', v_partner
  );
end;
$$;

revoke all on function public.apply_signup_code(text) from public;
grant execute on function public.apply_signup_code(text) to authenticated;

notify pgrst, 'reload schema';
