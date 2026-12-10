-- Training Modules Setup
-- Run in Supabase SQL Editor

-- Training modules table
create table if not exists public.training_modules (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  youtube_url text,
  points_awarded integer default 10,
  sort_order integer default 0
);

alter table public.training_modules enable row level security;

-- Anyone can read training modules
create policy "Training modules are viewable by everyone"
  on public.training_modules for select
  using (true);

-- Add module_id to certifications to link to training_modules (optional, we use module_name)
-- Seed initial modules
-- Seed modules (run once; replace YouTube URLs with real training videos)
insert into public.training_modules (name, description, youtube_url, points_awarded, sort_order)
values
  ('Introduction to Film Production', 'Overview of film production roles and workflows', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 10, 1),
  ('Directing Basics', 'Core concepts for aspiring directors', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 10, 2),
  ('Camera & Cinematography', 'Fundamentals of camera operation and lighting', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 10, 3),
  ('Editing Fundamentals', 'Introduction to film editing', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 10, 4),
  ('Production Design', 'Sets, costumes, and visual design', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 10, 5);

-- RPC: Complete a training module (insert certification + add points)
create or replace function public.complete_training_module(p_module_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_module record;
  v_exists boolean;
  v_points integer;
begin
  -- Get module
  select * into v_module from training_modules where id = p_module_id;
  if v_module is null then
    return json_build_object('success', false, 'error', 'Module not found');
  end if;

  -- Check if already completed
  select exists(
    select 1 from certifications
    where profile_id = auth.uid() and module_name = v_module.name
  ) into v_exists;
  if v_exists then
    return json_build_object('success', false, 'error', 'Already completed');
  end if;

  -- Insert certification
  insert into certifications (profile_id, module_name)
  values (auth.uid(), v_module.name);

  -- Add points to profile
  update profiles
  set points = points + v_module.points_awarded,
      updated_at = now()
  where id = auth.uid();

  return json_build_object('success', true, 'points_added', v_module.points_awarded);
end;
$$;

-- Allow authenticated users to call the function
grant execute on function public.complete_training_module(uuid) to authenticated;
