-- ============================================================================
-- Waypoint — GenAI Engineer journey tracker
-- Run this whole file once in Supabase SQL Editor (Project > SQL Editor > New query)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PROFILES — one row per invited user, linked 1:1 to auth.users
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Learner',
  is_public boolean not null default false,
  public_slug text unique,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user is created (i.e. when
-- you add the two invite-only accounts from the Supabase dashboard).
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. CURRICULUM (shared reference data — same for every user, seeded once)
-- ---------------------------------------------------------------------------
create table if not exists phases (
  id int primary key,
  number int not null,
  title text not null,
  subtitle text,
  week_range text,
  is_critical boolean not null default false
);

create table if not exists topics (
  id serial primary key,
  phase_id int not null references phases(id) on delete cascade,
  tier text not null check (tier in ('master', 'moderate', 'drop')),
  title text not null,
  note text,
  youtube_query text,
  youtube_channel text,
  sort_order int not null default 0
);

create table if not exists parallel_tracks (
  id serial primary key,
  title text not null,
  description text not null,
  sort_order int not null default 0
);

-- ---------------------------------------------------------------------------
-- 3. PER-USER PROGRESS
-- ---------------------------------------------------------------------------
create table if not exists topic_progress (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id int not null references topics(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'done')),
  updated_at timestamptz not null default now(),
  unique (user_id, topic_id)
);

create table if not exists daily_logs (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  is_rest_day boolean not null default false,
  summary text,
  dsa_minutes int not null default 0,
  dsa_notes text,
  interview_prep_minutes int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create table if not exists videos (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phase_id int references phases(id) on delete set null,
  title text not null,
  url text not null,
  video_id text,
  minutes_watched int not null default 0,
  total_minutes int,
  completed boolean not null default false,
  added_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists notes (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phase_id int references phases(id) on delete set null,
  log_date date,
  title text not null default 'Untitled note',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists files (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phase_id int references phases(id) on delete set null,
  file_name text not null,
  storage_path text not null,
  category text not null default 'material' check (category in ('material', 'pdf', 'note_attachment', 'other')),
  uploaded_at timestamptz not null default now()
);

create table if not exists interview_logs (
  id serial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  question text not null,
  notes text,
  self_rating int check (self_rating between 1 and 5),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table phases enable row level security;
alter table topics enable row level security;
alter table parallel_tracks enable row level security;
alter table topic_progress enable row level security;
alter table daily_logs enable row level security;
alter table videos enable row level security;
alter table notes enable row level security;
alter table files enable row level security;
alter table interview_logs enable row level security;

-- Curriculum is shared/global, non-sensitive reference data. Readable by
-- anyone (including anon, so the public /j/:slug page can render phase
-- names) — nobody can edit it from the client, only via SQL/seed.
create policy "curriculum publicly readable" on phases for select using (true);
create policy "curriculum publicly readable" on topics for select using (true);
create policy "curriculum publicly readable" on parallel_tracks for select using (true);

-- Profiles: you can read/update your own; anyone (incl. anon) can read a
-- profile that has opted into public sharing.
create policy "read own profile" on profiles for select using (auth.uid() = id);
create policy "update own profile" on profiles for update using (auth.uid() = id);
create policy "read public profile" on profiles for select using (is_public = true);

-- Generic "own rows only" policy, applied per table below.
create policy "own rows" on topic_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on daily_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on videos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on files for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on interview_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public read-only access for anyone whose profile.is_public = true.
-- Powers the /j/:slug shared journey page — no login required to view it.
create policy "public read via shared profile" on topic_progress for select
  using (exists (select 1 from profiles p where p.id = topic_progress.user_id and p.is_public = true));
create policy "public read via shared profile" on daily_logs for select
  using (exists (select 1 from profiles p where p.id = daily_logs.user_id and p.is_public = true));
create policy "public read via shared profile" on videos for select
  using (exists (select 1 from profiles p where p.id = videos.user_id and p.is_public = true));
create policy "public read via shared profile" on interview_logs for select
  using (exists (select 1 from profiles p where p.id = interview_logs.user_id and p.is_public = true));

-- Notes are often personal — only phase-linked notes are shown publicly,
-- never daily journal entries, even if the profile is public.
create policy "public read of phase notes via shared profile" on notes for select
  using (
    log_date is null
    and exists (select 1 from profiles p where p.id = notes.user_id and p.is_public = true)
  );

-- ---------------------------------------------------------------------------
-- 5. STORAGE — run once; safe to re-run (skips if bucket exists)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('learning-files', 'learning-files', false)
on conflict (id) do nothing;

create policy "own files upload" on storage.objects for insert
  with check (bucket_id = 'learning-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files read" on storage.objects for select
  using (bucket_id = 'learning-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files delete" on storage.objects for delete
  using (bucket_id = 'learning-files' and (storage.foldername(name))[1] = auth.uid()::text);
