-- ═══════════════════════════════════════════════════════════════
--  Migration 004: Enable RLS on core tables, create access policies
--  Run in: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- 1. Enable RLS on all remaining public tables
alter table public.users enable row level security;
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.materials enable row level security;
alter table public.questions enable row level security;
alter table public.test_sessions enable row level security;
alter table public.test_session_items enable row level security;
alter table public.test_attempts enable row level security;
alter table public.test_attempt_answers enable row level security;
alter table public.user_topic_stats enable row level security;
alter table public.user_streaks enable row level security;
alter table public.daily_sessions enable row level security;

-- 2. Base read-only policies (Public / Authenticated reads)
create policy "users: read basic details"
  on public.users for select
  using (true);

create policy "exams: select active"
  on public.exams for select
  using (is_active = true);

create policy "subjects: select active"
  on public.subjects for select
  using (is_active = true);

create policy "topics: select active"
  on public.topics for select
  using (is_active = true);

create policy "materials: read published"
  on public.materials for select
  using (status = 'published');

create policy "questions: read active"
  on public.questions for select
  using (is_active = true);

-- 3. User-owned data policies (Students)
-- Only the user who created these records can see/modify them
create policy "test_sessions: self select" on public.test_sessions for select using (user_id = auth.uid());
create policy "test_sessions: self insert" on public.test_sessions for insert with check (user_id = auth.uid());

create policy "test_session_items: user-owned select" on public.test_session_items for select using (
  exists (select 1 from public.test_sessions ts where ts.id = test_session_items.session_id and ts.user_id = auth.uid())
);

create policy "test_attempts: self select" on public.test_attempts for select using (user_id = auth.uid());
create policy "test_attempts: self insert" on public.test_attempts for insert with check (user_id = auth.uid());

create policy "test_attempt_answers: user-owned select" on public.test_attempt_answers for select using (
  exists (select 1 from public.test_attempts ta where ta.id = test_attempt_answers.attempt_id and ta.user_id = auth.uid())
);

create policy "user_topic_stats: self select" on public.user_topic_stats for select using (user_id = auth.uid());
create policy "user_topic_stats: self upsert" on public.user_topic_stats for insert with check (user_id = auth.uid());
create policy "user_topic_stats: self update" on public.user_topic_stats for update using (user_id = auth.uid());

create policy "user_streaks: self select" on public.user_streaks for select using (user_id = auth.uid());

create policy "daily_sessions: self select" on public.daily_sessions for select using (user_id = auth.uid());

-- NOTE: All Insert / Updates that happen in the serverless API (Next.js) use the Service Role key
-- The Service Role key inherently bypasses RLS.
-- These RLS policies ensure that if Flutter connects to Supabase directly in the future,
-- or if users attempt to use their own anon JWT to query Supabase directly, they can only see their own data.
-- Since Ranko architecture relies on Next.js as the backend orchestrator, these are primarily defense-in-depth.