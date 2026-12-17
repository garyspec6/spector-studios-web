-- Admin delete for community discussion posts.
-- Setup order step 26: docs/community-posts-admin-delete-setup.sql
-- Idempotent. Safe to run again. Run after community-posts-setup.sql and admin-setup.sql.
-- Deletes a post and any replies if those rows exist (parent_id on community_posts,
-- or a community_replies table). Members cannot delete posts.
-- The live site shows the admin delete control before this file is run; delete needs this RPC.

create or replace function public.admin_delete_community_post(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_parent boolean;
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  if p_id is null then
    return json_build_object('success', false, 'error', 'Post not found');
  end if;
  if to_regclass('public.community_posts') is null then
    return json_build_object('success', false, 'error', 'Discussions are setting up');
  end if;

  if to_regclass('public.community_replies') is not null then
    execute 'delete from public.community_replies where post_id = $1' using p_id;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'community_posts'
      and column_name = 'parent_id'
  ) into v_has_parent;

  if v_has_parent then
    delete from public.community_posts where parent_id = p_id;
  end if;

  delete from public.community_posts where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Post not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_delete_community_post(uuid) from public;
grant execute on function public.admin_delete_community_post(uuid) to authenticated;
