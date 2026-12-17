-- Members can delete their own discussion posts. Admins can still delete any post.
-- Setup order step 35: docs/community-posts-author-delete-setup.sql
-- Idempotent. Safe to run again. Run after community-posts-setup.sql and admin-setup.sql.
-- Adds delete_community_post (author or admin) and a DELETE RLS policy.
-- Recreates admin_delete_community_post to use the same path.
-- The live /community delete control shows before this file is run; delete needs this file.

drop policy if exists "Authors and admins can delete community posts" on public.community_posts;
create policy "Authors and admins can delete community posts"
  on public.community_posts
  for delete
  to authenticated
  using (
    author_id = (select auth.uid())
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and coalesce(p.is_admin, false) = true
    )
  );

grant delete on public.community_posts to authenticated;

create or replace function public.delete_community_post(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_parent boolean;
  v_author uuid;
  v_is_admin boolean;
begin
  if (select auth.uid()) is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if p_id is null then
    return json_build_object('success', false, 'error', 'Post not found');
  end if;
  if to_regclass('public.community_posts') is null then
    return json_build_object('success', false, 'error', 'Discussions are setting up');
  end if;

  select author_id into v_author
  from public.community_posts
  where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Post not found');
  end if;

  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and coalesce(p.is_admin, false) = true
  ) into v_is_admin;

  if v_author is distinct from (select auth.uid()) and coalesce(v_is_admin, false) is not true then
    return json_build_object('success', false, 'error', 'You can only delete your own posts');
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

create or replace function public.admin_delete_community_post(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  return public.delete_community_post(p_id);
end;
$$;

revoke all on function public.delete_community_post(uuid) from public;
grant execute on function public.delete_community_post(uuid) to authenticated;
revoke all on function public.admin_delete_community_post(uuid) from public;
grant execute on function public.admin_delete_community_post(uuid) to authenticated;

notify pgrst, 'reload schema';
