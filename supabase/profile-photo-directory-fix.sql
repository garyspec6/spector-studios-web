-- Keep directory cards and /directory/[id] on the latest approved crop.
-- Idempotent. Safe on the live project. Does not drop tables or delete member files.
-- Writes the current approved storage path on profiles at approve time.
-- Does not write a signed URL (those expire). Directory reads these paths, not avatar_url.
-- One approved photo per (profile, kind). RPC is POST so browsers do not reuse a cached GET.
-- Run after profile-photos-setup.sql. Safe to run again. The live site works before this file is run.

alter table public.profiles add column if not exists headshot_path text;
alter table public.profiles add column if not exists company_logo_path text;

with ranked as (
  select
    id,
    row_number() over (
      partition by profile_id, kind
      order by coalesce(reviewed_at, created_at) desc, created_at desc, id desc
    ) as rn
  from public.profile_images
  where status = 'approved'
)
update public.profile_images p
set status = 'replaced', reviewed_at = coalesce(p.reviewed_at, now())
from ranked r
where p.id = r.id and r.rn > 1;

create unique index if not exists profile_images_one_approved
  on public.profile_images (profile_id, kind)
  where status = 'approved';

update public.profiles p
set headshot_path = i.storage_path
from public.profile_images i
where i.profile_id = p.id
  and i.kind = 'headshot'
  and i.status = 'approved';

update public.profiles p
set company_logo_path = i.storage_path
from public.profile_images i
where i.profile_id = p.id
  and i.kind = 'company_logo'
  and i.status = 'approved';

create or replace function public.admin_review_profile_image(
  p_id uuid,
  p_status text,
  p_reason text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.profile_images;
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Not authorized');
  end if;
  if p_status not in ('approved', 'rejected') then
    return json_build_object('success', false, 'error', 'Unknown status');
  end if;

  select * into v_row from public.profile_images where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Not found');
  end if;
  if v_row.status <> 'pending' then
    return json_build_object('success', false, 'error', 'That photo is not waiting for review');
  end if;

  if p_status = 'approved' then
    update public.profile_images
      set status = 'replaced', reviewed_at = now(), reviewed_by = auth.uid()
      where profile_id = v_row.profile_id
        and kind = v_row.kind
        and status = 'approved'
        and id <> p_id;

    update public.profile_images
      set
        status = 'approved',
        rejection_reason = null,
        reviewed_at = now(),
        reviewed_by = auth.uid()
      where id = p_id;

    update public.profiles
      set
        headshot_path = case when v_row.kind = 'headshot' then v_row.storage_path else headshot_path end,
        company_logo_path = case when v_row.kind = 'company_logo' then v_row.storage_path else company_logo_path end,
        updated_at = now()
      where id = v_row.profile_id;
  else
    update public.profile_images
      set
        status = 'rejected',
        rejection_reason = nullif(btrim(coalesce(p_reason, '')), ''),
        reviewed_at = now(),
        reviewed_by = auth.uid()
      where id = p_id;
  end if;

  return json_build_object('success', true, 'status', p_status);
end;
$$;

drop function if exists public.get_directory_photos();
drop function if exists public.get_directory_photos(uuid);

create or replace function public.get_directory_photos(p_profile_id uuid default null)
returns table (
  profile_id uuid,
  id uuid,
  kind text,
  storage_path text,
  created_at timestamptz,
  reviewed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with latest as (
    select distinct on (i.profile_id, i.kind)
      i.profile_id,
      i.id,
      i.kind,
      i.storage_path,
      i.created_at,
      i.reviewed_at
    from public.profile_images i
    where i.status = 'approved'
      and i.kind in ('headshot', 'company_logo')
      and (p_profile_id is null or i.profile_id = p_profile_id)
    order by
      i.profile_id,
      i.kind,
      coalesce(i.reviewed_at, i.created_at) desc,
      i.created_at desc,
      i.id desc
  )
  select
    p.id,
    l.id,
    k.kind,
    coalesce(
      l.storage_path,
      case
        when k.kind = 'headshot' then nullif(p.headshot_path, '')
        else nullif(p.company_logo_path, '')
      end
    ) as storage_path,
    l.created_at,
    l.reviewed_at
  from public.profiles p
  cross join (values ('headshot'::text), ('company_logo'::text)) as k(kind)
  left join latest l on l.profile_id = p.id and l.kind = k.kind
  where (p_profile_id is null or p.id = p_profile_id)
    and coalesce(p.is_approved, false) = true
    and coalesce(p.show_in_directory, true) is true
    and coalesce(
      l.storage_path,
      case
        when k.kind = 'headshot' then nullif(p.headshot_path, '')
        else nullif(p.company_logo_path, '')
      end
    ) is not null;
$$;

revoke all on function public.admin_review_profile_image(uuid, text, text) from public;
revoke all on function public.get_directory_photos(uuid) from public;
grant execute on function public.admin_review_profile_image(uuid, text, text) to authenticated;
grant execute on function public.get_directory_photos(uuid) to anon, authenticated;
