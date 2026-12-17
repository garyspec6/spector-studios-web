-- Admin archive, restore, and delete for Contact us submissions.
-- Setup order step 31: docs/contact-messages-admin-setup.sql
-- Idempotent. Safe to run again. Run after contact-messages-setup.sql (step 6) and admin-setup.sql.
-- Skip this if you re-run an updated docs/contact-messages-setup.sql that already includes these RPCs.
-- Soft-archive hides a message from the default inbox. Restore puts it back. Delete removes the row.

alter table public.contact_messages add column if not exists archived boolean;
update public.contact_messages set archived = false where archived is null;
alter table public.contact_messages alter column archived set default false;
alter table public.contact_messages alter column archived set not null;

create index if not exists contact_messages_archived_created_at_idx
  on public.contact_messages (archived, created_at desc);

create or replace function public.admin_archive_contact_message(p_id uuid, p_archived boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and coalesce(p.is_admin, false) = true
  ) then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  if to_regclass('public.contact_messages') is null then
    return json_build_object('success', false, 'error', 'Contact inbox is setting up');
  end if;
  update public.contact_messages
    set archived = coalesce(p_archived, true)
    where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Message not found');
  end if;
  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_delete_contact_message(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and coalesce(p.is_admin, false) = true
  ) then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  if to_regclass('public.contact_messages') is null then
    return json_build_object('success', false, 'error', 'Contact inbox is setting up');
  end if;
  delete from public.contact_messages where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Message not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_archive_contact_message(uuid, boolean) from public;
grant execute on function public.admin_archive_contact_message(uuid, boolean) to authenticated;
revoke all on function public.admin_delete_contact_message(uuid) from public;
grant execute on function public.admin_delete_contact_message(uuid) to authenticated;

notify pgrst, 'reload schema';
