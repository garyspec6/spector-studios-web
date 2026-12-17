-- Require a call sheet on new hours entries.
-- Setup order step 33: docs/verified-hours-call-sheet-required-setup.sql
-- Recreates the insert RLS policy so a row must include document_path or document_url.
-- Does not change existing rows. Safe to run again.
-- Run after call-sheets-hours-setup.sql.
-- The live /hours form blocks submit without a file before this file is run;
-- REST inserts without a sheet still work until this file runs.

drop policy if exists "Users can insert own verified hours" on public.verified_hours;
create policy "Users can insert own verified hours"
  on public.verified_hours for insert
  to authenticated
  with check (
    auth.uid() = profile_id
    and public.member_can_log_hours()
    and (
      (document_path is not null and length(btrim(document_path)) > 0)
      or (document_url is not null and length(btrim(document_url)) > 0)
    )
  );

notify pgrst, 'reload schema';
