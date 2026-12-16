-- Community discussions + silent moderation holds
-- Setup order step 5: docs/community-posts-setup.sql
-- Run in the Supabase SQL Editor after admin-setup.

create extension if not exists "uuid-ossp";

create table if not exists public.community_posts (
  id uuid default uuid_generate_v4() primary key,
  author_id uuid references auth.users on delete set null,
  author_email text,
  body text not null,
  status text not null check (status in ('published', 'held')),
  hold_reason text,
  created_at timestamptz default now()
);

create index if not exists community_posts_status_created_idx
  on public.community_posts (status, created_at desc);

alter table public.community_posts enable row level security;

drop policy if exists "Published community posts are public" on public.community_posts;
create policy "Published community posts are public"
  on public.community_posts for select
  using (
    status = 'published'
    or author_id = auth.uid()
    or exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

drop policy if exists "Members can insert own community posts" on public.community_posts;
create policy "Members can insert own community posts"
  on public.community_posts for insert
  with check (auth.uid() = author_id);

grant select, insert on public.community_posts to authenticated;
grant select on public.community_posts to anon;
