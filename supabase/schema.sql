-- ============================================================================
-- Career OS — Supabase schema
-- Run this entire file in the Supabase SQL editor (Dashboard -> SQL -> New query).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  education text not null default '',
  current_skills jsonb not null default '[]'::jsonb,
  interests jsonb not null default '[]'::jsonb,
  target_role text not null default '',
  weekly_hours integer not null default 8 check (weekly_hours between 1 and 60),
  timeline_weeks integer not null default 12 check (timeline_weeks between 2 and 52),
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- skill_analyses (history is kept; the newest row is the active analysis)
-- ---------------------------------------------------------------------------
create table if not exists public.skill_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  existing_skills jsonb not null default '[]'::jsonb,
  must_learn jsonb not null default '[]'::jsonb,
  should_learn jsonb not null default '[]'::jsonb,
  can_learn jsonb not null default '[]'::jsonb,
  identified_gap text not null default '',
  source text not null default 'fallback',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- roadmaps
-- ---------------------------------------------------------------------------
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  timeline_weeks integer not null default 12,
  weekly_hours integer not null default 8,
  summary text not null default '',
  milestones jsonb not null default '[]'::jsonb,
  source text not null default 'fallback',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- project_plans
-- ---------------------------------------------------------------------------
create table if not exists public.project_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  items jsonb not null default '[]'::jsonb,
  source text not null default 'fallback',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- progress (one row per milestone, unique per roadmap)
-- ---------------------------------------------------------------------------
create table if not exists public.progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  roadmap_id uuid not null references public.roadmaps (id) on delete cascade,
  milestone_id text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, roadmap_id, milestone_id)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists profiles_target_role_idx on public.profiles (target_role);
create index if not exists skill_analyses_user_created_idx
  on public.skill_analyses (user_id, created_at desc);
create index if not exists roadmaps_user_created_idx
  on public.roadmaps (user_id, created_at desc);
create index if not exists project_plans_user_created_idx
  on public.project_plans (user_id, created_at desc);
create index if not exists progress_user_roadmap_idx
  on public.progress (user_id, roadmap_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists progress_set_updated_at on public.progress;
create trigger progress_set_updated_at
  before update on public.progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever a user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.skill_analyses enable row level security;
alter table public.roadmaps enable row level security;
alter table public.project_plans enable row level security;
alter table public.progress enable row level security;

-- profiles: a user can only touch their own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = id);

-- skill_analyses
drop policy if exists "skill_analyses_select_own" on public.skill_analyses;
create policy "skill_analyses_select_own" on public.skill_analyses
  for select using (auth.uid() = user_id);

drop policy if exists "skill_analyses_insert_own" on public.skill_analyses;
create policy "skill_analyses_insert_own" on public.skill_analyses
  for insert with check (auth.uid() = user_id);

drop policy if exists "skill_analyses_delete_own" on public.skill_analyses;
create policy "skill_analyses_delete_own" on public.skill_analyses
  for delete using (auth.uid() = user_id);

-- roadmaps
drop policy if exists "roadmaps_select_own" on public.roadmaps;
create policy "roadmaps_select_own" on public.roadmaps
  for select using (auth.uid() = user_id);

drop policy if exists "roadmaps_insert_own" on public.roadmaps;
create policy "roadmaps_insert_own" on public.roadmaps
  for insert with check (auth.uid() = user_id);

drop policy if exists "roadmaps_delete_own" on public.roadmaps;
create policy "roadmaps_delete_own" on public.roadmaps
  for delete using (auth.uid() = user_id);

-- project_plans
drop policy if exists "project_plans_select_own" on public.project_plans;
create policy "project_plans_select_own" on public.project_plans
  for select using (auth.uid() = user_id);

drop policy if exists "project_plans_insert_own" on public.project_plans;
create policy "project_plans_insert_own" on public.project_plans
  for insert with check (auth.uid() = user_id);

drop policy if exists "project_plans_delete_own" on public.project_plans;
create policy "project_plans_delete_own" on public.project_plans
  for delete using (auth.uid() = user_id);

-- progress
drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_delete_own" on public.progress
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Grants (RLS still applies)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.skill_analyses to authenticated;
grant select, insert, update, delete on public.roadmaps to authenticated;
grant select, insert, update, delete on public.project_plans to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
