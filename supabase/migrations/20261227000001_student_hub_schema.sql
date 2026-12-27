-- Student Hub v2 — Complete Production PostgreSQL Schema & Row Level Security
-- Safe to run on top of existing student_data table (idempotent where possible).

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Legacy compatibility table (preserved from starter app)
create table if not exists public.student_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tasks jsonb not null default '[]'::jsonb,
  profile jsonb not null default '{"name":"","type":"College student"}'::jsonb,
  sessions integer not null default 0 check (sessions >= 0),
  updated_at timestamptz not null default now()
);
alter table public.student_data enable row level security;

-- 2. User profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 1000),
  education_level text not null default 'Undergraduate' check (
    education_level in (
      'School', 'Intermediate', 'Undergraduate', 'Postgraduate',
      'Engineering', 'Competitive Exams', 'UPSC Aspirant', 'Fresher / Job Seeker'
    )
  ),
  institution text default '' check (char_length(institution) <= 160),
  interests text[] not null default '{}',
  bio text default '' check (char_length(bio) <= 400),
  target_exam text default '' check (char_length(target_exam) <= 120),
  daily_goal_minutes integer not null default 120 check (daily_goal_minutes between 15 and 960),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. User preferences (includes unified Default / Day / Night theme mode)
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme_mode text not null default 'default' check (theme_mode in ('default', 'day', 'night')),
  pomodoro_focus_minutes integer not null default 25 check (pomodoro_focus_minutes between 5 and 90),
  pomodoro_break_minutes integer not null default 5 check (pomodoro_break_minutes between 1 and 30),
  email_notifications boolean not null default true,
  exam_reminders boolean not null default true,
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_user_preferences_updated_at on public.user_preferences;
create trigger trg_user_preferences_updated_at before update on public.user_preferences
  for each row execute function public.set_updated_at();

-- Auto-create profile & preferences on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, education_level, institution, interests)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data->>'education_level', ''), 'Undergraduate'),
    coalesce(new.raw_user_meta_data->>'institution', ''),
    coalesce(
      array(select jsonb_array_elements_text(new.raw_user_meta_data->'interests')),
      '{}'::text[]
    )
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  color text not null default '#5b5ce6',
  target_hours_weekly integer not null default 4 check (target_hours_weekly between 0 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_subjects_user on public.subjects(user_id);

-- 5. Study tasks (priorities strictly Normal, Low, High)
create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  subject_name text default 'General' check (char_length(subject_name) <= 80),
  title text not null check (char_length(title) between 1 and 200),
  notes text default '' check (char_length(notes) <= 1000),
  priority text not null default 'Normal' check (priority in ('Low', 'Normal', 'High')),
  due_date date,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_study_tasks_user_due on public.study_tasks(user_id, due_date);
create index if not exists idx_study_tasks_user_completed on public.study_tasks(user_id, completed);
drop trigger if exists trg_study_tasks_updated_at on public.study_tasks;
create trigger trg_study_tasks_updated_at before update on public.study_tasks
  for each row execute function public.set_updated_at();

-- 6. Study sessions (Pomodoro & focus tracking)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_name text default 'Focus Session',
  duration_minutes integer not null check (duration_minutes between 1 and 360),
  mode text not null default 'focus' check (mode in ('focus', 'break')),
  completed_at timestamptz not null default now()
);
create index if not exists idx_study_sessions_user_time on public.study_sessions(user_id, completed_at desc);

-- 7. Timetable entries
create table if not exists public.timetable_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week text not null check (day_of_week in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')),
  start_time text not null,
  end_time text not null,
  subject text not null check (char_length(subject) between 1 and 100),
  room text default '' check (char_length(room) <= 80),
  color text not null default '#5b5ce6',
  created_at timestamptz not null default now()
);
create index if not exists idx_timetable_user on public.timetable_entries(user_id);

-- 8. Saved resources & bookmarks
create table if not exists public.saved_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id text not null,
  title text not null,
  category text not null,
  url text not null,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);
create index if not exists idx_saved_resources_user on public.saved_resources(user_id);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null check (entity_type in ('resource', 'coding_topic', 'opportunity', 'upsc_topic', 'post')),
  entity_id text not null,
  title text not null,
  url text,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_id)
);
create index if not exists idx_bookmarks_user on public.bookmarks(user_id);

-- 9. Learning progress (Coding & DSA, UPSC syllabus, courses)
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module text not null check (module in ('coding', 'dsa', 'upsc', 'course')),
  item_key text not null,
  status text not null default 'completed' check (status in ('not_started', 'in_progress', 'completed')),
  notes text default '',
  updated_at timestamptz not null default now(),
  unique (user_id, module, item_key)
);
create index if not exists idx_learning_progress_user on public.learning_progress(user_id, module);

-- 10. Quizzes & expanding question pool
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  difficulty text not null default 'Medium' check (difficulty in ('Easy', 'Medium', 'Hard')),
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index >= 0 and correct_index <= 3),
  explanation text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_quiz_questions_category on public.quiz_questions(category, difficulty);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  difficulty text not null default 'All',
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null check (correct_count >= 0),
  score_percent integer not null check (score_percent between 0 and 100),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  question_ids text[] not null default '{}',
  completed_at timestamptz not null default now()
);
create index if not exists idx_quiz_attempts_user on public.quiz_attempts(user_id, completed_at desc);

create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  selected_index integer,
  is_correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_quiz_answers_attempt on public.quiz_answers(attempt_id);

-- 11. Community posts, comments & reports
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 120),
  author_role text default 'Student',
  category text not null default 'General' check (category in ('General', 'Doubt Q&A', 'Programming', 'UPSC', 'Placements', 'Study Group', 'Resources')),
  title text not null check (char_length(title) between 3 and 180),
  body text not null check (char_length(body) between 5 and 4000),
  tags text[] not null default '{}',
  upvotes integer not null default 0 check (upvotes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_community_posts_created on public.community_posts(created_at desc);
create index if not exists idx_community_posts_category on public.community_posts(category);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists idx_community_comments_post on public.community_comments(post_id, created_at asc);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

-- 12. Notifications & User Activities
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  type text not null default 'info' check (type in ('info', 'deadline', 'achievement', 'system')),
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

create table if not exists public.user_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  category text not null default 'general',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_user_activities_user on public.user_activities(user_id, created_at desc);

-- 13. Saved Opportunities & Resumes
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id text not null,
  title text not null,
  provider text not null,
  url text not null,
  status text not null default 'saved' check (status in ('saved', 'applied', 'shortlisted')),
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My Resume',
  template text not null default 'minimal' check (template in ('minimal', 'modern', 'academic')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_resumes_user on public.resumes(user_id);

-- =========================================================================
-- ROW LEVEL SECURITY POLICIES
-- =========================================================================

-- student_data
drop policy if exists "Users can read their own student data" on public.student_data;
create policy "Users can read their own student data" on public.student_data for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert their own student data" on public.student_data;
create policy "Users can insert their own student data" on public.student_data for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own student data" on public.student_data;
create policy "Users can update their own student data" on public.student_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- profiles
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- user_preferences
alter table public.user_preferences enable row level security;
drop policy if exists "prefs_own" on public.user_preferences;
create policy "prefs_own" on public.user_preferences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- subjects
alter table public.subjects enable row level security;
drop policy if exists "subjects_own" on public.subjects;
create policy "subjects_own" on public.subjects for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- study_tasks
alter table public.study_tasks enable row level security;
drop policy if exists "tasks_own" on public.study_tasks;
create policy "tasks_own" on public.study_tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- study_sessions
alter table public.study_sessions enable row level security;
drop policy if exists "sessions_own" on public.study_sessions;
create policy "sessions_own" on public.study_sessions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- timetable_entries
alter table public.timetable_entries enable row level security;
drop policy if exists "timetable_own" on public.timetable_entries;
create policy "timetable_own" on public.timetable_entries for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- saved_resources
alter table public.saved_resources enable row level security;
drop policy if exists "saved_resources_own" on public.saved_resources;
create policy "saved_resources_own" on public.saved_resources for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- bookmarks
alter table public.bookmarks enable row level security;
drop policy if exists "bookmarks_own" on public.bookmarks;
create policy "bookmarks_own" on public.bookmarks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- learning_progress
alter table public.learning_progress enable row level security;
drop policy if exists "learning_progress_own" on public.learning_progress;
create policy "learning_progress_own" on public.learning_progress for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- quiz_questions (public read for signed-in users, admin/service_role writes)
alter table public.quiz_questions enable row level security;
drop policy if exists "quiz_questions_read" on public.quiz_questions;
create policy "quiz_questions_read" on public.quiz_questions for select to authenticated, anon using (true);

-- quiz_attempts & answers
alter table public.quiz_attempts enable row level security;
drop policy if exists "quiz_attempts_own" on public.quiz_attempts;
create policy "quiz_attempts_own" on public.quiz_attempts for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.quiz_answers enable row level security;
drop policy if exists "quiz_answers_own" on public.quiz_answers;
create policy "quiz_answers_own" on public.quiz_answers for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- community_posts (readable by authenticated users; author edits/deletes own)
alter table public.community_posts enable row level security;
drop policy if exists "community_posts_read" on public.community_posts;
create policy "community_posts_read" on public.community_posts for select to authenticated using (true);
drop policy if exists "community_posts_insert" on public.community_posts;
create policy "community_posts_insert" on public.community_posts for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "community_posts_update_own" on public.community_posts;
create policy "community_posts_update_own" on public.community_posts for update to authenticated using ((select auth.uid()) = author_id) with check ((select auth.uid()) = author_id);
drop policy if exists "community_posts_delete_own" on public.community_posts;
create policy "community_posts_delete_own" on public.community_posts for delete to authenticated using ((select auth.uid()) = author_id);

-- community_comments
alter table public.community_comments enable row level security;
drop policy if exists "community_comments_read" on public.community_comments;
create policy "community_comments_read" on public.community_comments for select to authenticated using (true);
drop policy if exists "community_comments_insert" on public.community_comments;
create policy "community_comments_insert" on public.community_comments for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "community_comments_delete_own" on public.community_comments;
create policy "community_comments_delete_own" on public.community_comments for delete to authenticated using ((select auth.uid()) = author_id);

-- content_reports (users can submit and view their own reports)
alter table public.content_reports enable row level security;
drop policy if exists "content_reports_insert" on public.content_reports;
create policy "content_reports_insert" on public.content_reports for insert to authenticated with check ((select auth.uid()) = reporter_id);
drop policy if exists "content_reports_select_own" on public.content_reports;
create policy "content_reports_select_own" on public.content_reports for select to authenticated using ((select auth.uid()) = reporter_id);

-- notifications
alter table public.notifications enable row level security;
drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- user_activities
alter table public.user_activities enable row level security;
drop policy if exists "user_activities_own" on public.user_activities;
create policy "user_activities_own" on public.user_activities for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- saved_opportunities
alter table public.saved_opportunities enable row level security;
drop policy if exists "saved_opportunities_own" on public.saved_opportunities;
create policy "saved_opportunities_own" on public.saved_opportunities for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- resumes
alter table public.resumes enable row level security;
drop policy if exists "resumes_own" on public.resumes;
create policy "resumes_own" on public.resumes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Storage bucket for user avatars (run once in Supabase Dashboard or via CLI)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars_user_upload" on storage.objects;
create policy "avatars_user_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "avatars_user_update" on storage.objects;
create policy "avatars_user_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
