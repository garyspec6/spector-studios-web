-- Diagnostic only. Does not change data.
-- Run in the SQL Editor on the live project (toyawzcscrtxpakplpiy).
-- Expected after a successful step 24: all four booleans true.

select
  to_regclass('public.platform_settings') is not null as table_exists,
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'platform_settings'
      and column_name = 'partner_signup_code'
  ) as has_partner_col,
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'platform_settings'
      and column_name = 'donor_signup_code'
  ) as has_donor_col,
  to_regprocedure('public.admin_set_signup_codes(text, text)') is not null as has_save_rpc,
  to_regprocedure('public.lookup_signup_code(text)') is not null as has_lookup_rpc;

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'platform_settings'
order by 1, 2;
