-- Run in Supabase SQL editor (or psql) after creating a project.
-- Adjust schema name if needed; public is default.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Stories & content graph
-- ---------------------------------------------------------------------------
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  genre text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  title text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists chapters_story_id_idx on public.chapters (story_id);

create table if not exists public.scenes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  title text,
  body_text text,
  sort_order int not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists scenes_chapter_id_idx on public.scenes (chapter_id);

create table if not exists public.choices (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.scenes (id) on delete cascade,
  label text not null,
  target_scene_id uuid references public.scenes (id) on delete set null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists choices_scene_id_idx on public.choices (scene_id);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  name text not null,
  description text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists characters_story_id_idx on public.characters (story_id);

create table if not exists public.story_assets (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  kind text not null,
  url text,
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists story_assets_story_id_idx on public.story_assets (story_id);

create table if not exists public.story_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  story_id uuid not null references public.stories (id) on delete cascade,
  current_chapter_id uuid references public.chapters (id) on delete set null,
  current_scene_id uuid references public.scenes (id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, story_id)
);

create index if not exists story_progress_user_idx on public.story_progress (user_id);
create index if not exists story_progress_story_idx on public.story_progress (story_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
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

do $$
declare
  t text;
begin
  foreach t in array array['profiles','stories','chapters','scenes','choices','characters','story_progress']
  loop
    execute format('drop trigger if exists trg_%I_updated on public.%I;', t, t);
    execute format(
      'create trigger trg_%I_updated before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.chapters enable row level security;
alter table public.scenes enable row level security;
alter table public.choices enable row level security;
alter table public.characters enable row level security;
alter table public.story_assets enable row level security;
alter table public.story_progress enable row level security;

-- Profiles: users manage their own row
drop policy if exists "profiles_self" on public.profiles;
create policy "profiles_self"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Stories: owner CRUD; anyone can read published (for storefront / discovery)
drop policy if exists "stories_owner_all" on public.stories;
create policy "stories_owner_all"
  on public.stories for all
  using (auth.uid() = user_id and deleted_at is null)
  with check (auth.uid() = user_id);

drop policy if exists "stories_public_read" on public.stories;
create policy "stories_public_read"
  on public.stories for select
  using (status = 'published' and deleted_at is null);

-- Chapters: read if story is yours or published; mutate only as owner
drop policy if exists "chapters_via_story" on public.chapters;
drop policy if exists "chapters_select" on public.chapters;
drop policy if exists "chapters_insert" on public.chapters;
drop policy if exists "chapters_update" on public.chapters;
drop policy if exists "chapters_delete" on public.chapters;

create policy "chapters_select"
  on public.chapters for select
  using (
    exists (
      select 1 from public.stories s
      where s.id = chapters.story_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

create policy "chapters_insert"
  on public.chapters for insert
  with check (
    exists (
      select 1 from public.stories s
      where s.id = chapters.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

create policy "chapters_update"
  on public.chapters for update
  using (
    exists (
      select 1 from public.stories s
      where s.id = chapters.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

create policy "chapters_delete"
  on public.chapters for delete
  using (
    exists (
      select 1 from public.stories s
      where s.id = chapters.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

-- Scenes: same pattern — write only as story owner
drop policy if exists "scenes_read" on public.scenes;
create policy "scenes_read"
  on public.scenes for select
  using (
    exists (
      select 1
      from public.chapters c
      join public.stories s on s.id = c.story_id
      where c.id = scenes.chapter_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

drop policy if exists "scenes_write_owner" on public.scenes;
create policy "scenes_write_owner"
  on public.scenes for insert
  with check (
    exists (
      select 1
      from public.chapters c
      join public.stories s on s.id = c.story_id
      where c.id = scenes.chapter_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

drop policy if exists "scenes_update_owner" on public.scenes;
create policy "scenes_update_owner"
  on public.scenes for update
  using (
    exists (
      select 1
      from public.chapters c
      join public.stories s on s.id = c.story_id
      where c.id = scenes.chapter_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

drop policy if exists "scenes_delete_owner" on public.scenes;
create policy "scenes_delete_owner"
  on public.scenes for delete
  using (
    exists (
      select 1
      from public.chapters c
      join public.stories s on s.id = c.story_id
      where c.id = scenes.chapter_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

-- Choices: read if scene readable; write if story owner
drop policy if exists "choices_read" on public.choices;
create policy "choices_read"
  on public.choices for select
  using (
    exists (
      select 1
      from public.scenes sc
      join public.chapters c on c.id = sc.chapter_id
      join public.stories s on s.id = c.story_id
      where sc.id = choices.scene_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

drop policy if exists "choices_write_owner" on public.choices;
create policy "choices_write_owner"
  on public.choices for insert
  with check (
    exists (
      select 1
      from public.scenes sc
      join public.chapters c on c.id = sc.chapter_id
      join public.stories s on s.id = c.story_id
      where sc.id = choices.scene_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

drop policy if exists "choices_update_owner" on public.choices;
create policy "choices_update_owner"
  on public.choices for update
  using (
    exists (
      select 1
      from public.scenes sc
      join public.chapters c on c.id = sc.chapter_id
      join public.stories s on s.id = c.story_id
      where sc.id = choices.scene_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

drop policy if exists "choices_delete_owner" on public.choices;
create policy "choices_delete_owner"
  on public.choices for delete
  using (
    exists (
      select 1
      from public.scenes sc
      join public.chapters c on c.id = sc.chapter_id
      join public.stories s on s.id = c.story_id
      where sc.id = choices.scene_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

-- Characters: owner read/write; optional public read for published stories
drop policy if exists "characters_read" on public.characters;
create policy "characters_read"
  on public.characters for select
  using (
    exists (
      select 1 from public.stories s
      where s.id = characters.story_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

drop policy if exists "characters_write_owner" on public.characters;
create policy "characters_write_owner"
  on public.characters for all
  using (
    exists (
      select 1 from public.stories s
      where s.id = characters.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  )
  with check (
    exists (
      select 1 from public.stories s
      where s.id = characters.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

-- Story assets: owner only
drop policy if exists "story_assets_owner" on public.story_assets;
create policy "story_assets_owner"
  on public.story_assets for all
  using (
    exists (
      select 1 from public.stories s
      where s.id = story_assets.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  )
  with check (
    exists (
      select 1 from public.stories s
      where s.id = story_assets.story_id
        and s.user_id = auth.uid()
        and s.deleted_at is null
    )
  );

-- Progress: row owner only; story must be owned or published
drop policy if exists "progress_select" on public.story_progress;
create policy "progress_select"
  on public.story_progress for select
  using (auth.uid() = user_id);

drop policy if exists "progress_write" on public.story_progress;
create policy "progress_write"
  on public.story_progress for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.stories s
      where s.id = story_progress.story_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

drop policy if exists "progress_update" on public.story_progress;
create policy "progress_update"
  on public.story_progress for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.stories s
      where s.id = story_progress.story_id
        and s.deleted_at is null
        and (s.user_id = auth.uid() or s.status = 'published')
    )
  );

drop policy if exists "progress_delete" on public.story_progress;
create policy "progress_delete"
  on public.story_progress for delete
  using (auth.uid() = user_id);
