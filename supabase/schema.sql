-- ============================================================
-- SkillSync Supabase PostgreSQL Schema
-- Run this entire file once in:
-- Supabase Dashboard -> SQL Editor -> New query -> Run
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (automatically synced from auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  initials text not null,
  avatar_url text,
  provider text not null default 'email',
  headline text not null default 'University Builder',
  university text not null default '',
  department text not null default '',
  graduation_year int,
  timezone text not null default 'UTC+5:30',
  availability_hrs int not null default 10,
  bio text not null default '',
  skills text[] not null default '{}',
  open_to text[] not null default '{"HACKATHON","STARTUP"}',
  github_handle text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  tagline text not null,
  description text not null default '',
  type text not null check (type in ('HACKATHON','RESEARCH','PERSONAL','STARTUP','OPEN_SOURCE')),
  status text not null default 'OPEN' check (status in ('DRAFT','OPEN','IN_PROGRESS','COMPLETED','ARCHIVED')),
  university text not null default '',
  deadline text not null default 'Rolling',
  commitment text not null default '6–8 hrs/wk',
  tags text[] not null default '{}',
  repo_url text,
  created_at timestamptz not null default now()
);

-- 3. PROJECT ROLES
create table if not exists public.project_roles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  openings int not null default 1 check (openings > 0),
  filled int not null default 0 check (filled >= 0),
  min_level text not null default 'INTERMEDIATE' check (min_level in ('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT')),
  required_skills text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 4. APPLICATIONS
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  role_id uuid not null references public.project_roles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  cover_message text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING','ACCEPTED','REJECTED','WITHDRAWN')),
  created_at timestamptz not null default now(),
  unique(role_id, user_id)
);

-- 5. TEAM INVITES
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  builder_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  role_title text not null default 'Collaborator',
  status text not null default 'PENDING' check (status in ('PENDING','ACCEPTED','DECLINED')),
  created_at timestamptz not null default now()
);

-- 6. WORKSPACE TASKS
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  project_title text not null default 'General',
  title text not null,
  status text not null default 'TODO' check (status in ('TODO','IN_PROGRESS','REVIEW','DONE')),
  priority text not null default 'MEDIUM' check (priority in ('LOW','MEDIUM','HIGH')),
  tag text not null default 'Engineering',
  due_label text not null default 'Next week',
  created_at timestamptz not null default now()
);

-- ============================================================
-- AUTOMATIC PROFILE CREATION ON SIGNUP (Email & Google OAuth)
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_initials text;
  v_provider text;
begin
  v_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1),
    'Student Builder'
  );

  v_initials := upper(
    substring(split_part(trim(v_name), ' ', 1), 1, 1) ||
    coalesce(nullif(substring(split_part(trim(v_name), ' ', 2), 1, 1), ''), substring(trim(v_name), 2, 1))
  );

  v_provider := coalesce(new.raw_app_meta_data ->> 'provider', 'email');

  insert into public.profiles (
    id, email, full_name, initials, avatar_url, provider, university, department
  ) values (
    new.id,
    new.email,
    v_name,
    coalesce(nullif(v_initials, ''), 'SB'),
    new.raw_user_meta_data ->> 'avatar_url',
    v_provider,
    coalesce(new.raw_user_meta_data ->> 'university', ''),
    coalesce(new.raw_user_meta_data ->> 'department', '')
  )
  on conflict (id) do update set
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    provider = excluded.provider,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_roles enable row level security;
alter table public.applications enable row level security;
alter table public.invites enable row level security;
alter table public.tasks enable row level security;

-- Profiles: public read, owner update/insert
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles for select using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Projects: public read, authenticated create, owner update/delete
drop policy if exists "projects_select_all" on public.projects;
create policy "projects_select_all" on public.projects for select using (true);

drop policy if exists "projects_insert_auth" on public.projects;
create policy "projects_insert_auth" on public.projects for insert with check (auth.uid() = owner_id);

drop policy if exists "projects_update_owner" on public.projects;
create policy "projects_update_owner" on public.projects for update using (auth.uid() = owner_id);

drop policy if exists "projects_delete_owner" on public.projects;
create policy "projects_delete_owner" on public.projects for delete using (auth.uid() = owner_id);

-- Project roles: public read, project owner write
drop policy if exists "roles_select_all" on public.project_roles;
create policy "roles_select_all" on public.project_roles for select using (true);

drop policy if exists "roles_insert_owner" on public.project_roles;
create policy "roles_insert_owner" on public.project_roles for insert with check (
  exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
);

drop policy if exists "roles_update_owner" on public.project_roles;
create policy "roles_update_owner" on public.project_roles for update using (
  exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
);

-- Applications: applicant & project owner can read, applicant can create, applicant or owner can update
drop policy if exists "apps_select_involved" on public.applications;
create policy "apps_select_involved" on public.applications for select using (
  auth.uid() = user_id or exists (
    select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()
  )
);

drop policy if exists "apps_insert_own" on public.applications;
create policy "apps_insert_own" on public.applications for insert with check (auth.uid() = user_id);

drop policy if exists "apps_update_own" on public.applications;
create policy "apps_update_own" on public.applications for update using (
  auth.uid() = user_id or exists (
    select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()
  )
);

-- Invites: sender & recipient can read, sender can insert, recipient can respond
drop policy if exists "invites_select_involved" on public.invites;
create policy "invites_select_involved" on public.invites for select using (
  auth.uid() = sender_id or auth.uid() = builder_id
);

drop policy if exists "invites_insert_sender" on public.invites;
create policy "invites_insert_sender" on public.invites for insert with check (auth.uid() = sender_id);

drop policy if exists "invites_update_recipient" on public.invites;
create policy "invites_update_recipient" on public.invites for update using (auth.uid() = builder_id);

-- Tasks: owner full access
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own" on public.tasks for select using (auth.uid() = owner_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own" on public.tasks for insert with check (auth.uid() = owner_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own" on public.tasks for update using (auth.uid() = owner_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own" on public.tasks for delete using (auth.uid() = owner_id);

-- ============================================================
-- TABLE GRANTS (Required for Supabase API / publishable key)
-- ============================================================
grant usage on schema public to anon, authenticated;

-- Public directory read access
grant select on public.profiles, public.projects, public.project_roles to anon, authenticated;

-- Authenticated user write/manage access (enforced by RLS above)
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert, update, delete on public.project_roles to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant select, insert, update, delete on public.invites to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

-- Reload PostgREST schema cache
notify pgrst, 'reload schema';
