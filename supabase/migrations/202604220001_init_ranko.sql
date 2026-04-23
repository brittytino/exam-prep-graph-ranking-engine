create extension if not exists pgcrypto;

create type user_role as enum ('student', 'creator', 'admin');
create type material_kind as enum ('pdf', 'note', 'video', 'concept');
create type language_mode as enum ('ta', 'en', 'bilingual');
create type creator_status as enum ('pending', 'verified', 'rejected', 'suspended');
create type content_status as enum ('draft', 'review', 'published', 'rejected', 'archived');
create type difficulty_level as enum ('easy', 'medium', 'hard');
create type session_mode as enum ('daily', 'practice', 'mock');
create type payment_status as enum ('created', 'paid', 'failed', 'refunded');
create type purchase_status as enum ('paid', 'cancelled', 'refunded');
create type subscription_status as enum ('active', 'expired', 'cancelled');
create type withdrawal_status as enum ('requested', 'approved', 'processing', 'paid', 'rejected');

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  role user_role not null default 'student',
  google_sub text,
  locale text default 'ta-IN',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists auth_otps (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_auth_otps_email_created_at on auth_otps(email, created_at desc);

create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_ta text not null,
  name_en text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  code text not null,
  name_ta text not null,
  name_en text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exam_id, code)
);

create index if not exists idx_subjects_exam_id on subjects(exam_id);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id) on delete cascade,
  code text not null,
  name_ta text not null,
  name_en text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, code)
);

create index if not exists idx_topics_subject_id on topics(subject_id);

create table if not exists user_target_exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, exam_id)
);

create table if not exists creators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  status creator_status not null default 'pending',
  bio text,
  verified_at timestamptz,
  verified_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  creator_id uuid references users(id),
  title_ta text not null,
  title_en text,
  summary_ta text,
  summary_en text,
  kind material_kind not null,
  language_mode language_mode not null,
  cloudinary_public_id text not null,
  is_premium boolean not null default false,
  price_paise int not null default 0 check (price_paise >= 0),
  status content_status not null default 'draft',
  published_at timestamptz,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_materials_topic_id on materials(topic_id);
create index if not exists idx_materials_status on materials(status);
create index if not exists idx_materials_creator_id on materials(creator_id);

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  difficulty difficulty_level not null,
  language_mode language_mode not null,
  question_ta text not null,
  question_en text,
  options_ta text[] not null,
  options_en text[],
  answer_index int not null,
  explanation_ta text,
  explanation_en text,
  marks numeric(6,2) not null default 1,
  negative_marks numeric(6,2) not null default 0,
  is_pyq boolean not null default false,
  pyq_year int,
  is_active boolean not null default true,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_questions_exam_topic on questions(exam_id, topic_id);
create index if not exists idx_questions_active on questions(is_active);

create table if not exists test_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  mode session_mode not null,
  language language_mode not null,
  total_questions int not null,
  config_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_test_sessions_user_exam on test_sessions(user_id, exam_id, created_at desc);

create table if not exists test_session_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references test_sessions(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  sort_order int not null,
  created_at timestamptz not null default now(),
  unique (session_id, question_id)
);

create index if not exists idx_test_session_items_session on test_session_items(session_id, sort_order);

create table if not exists test_attempts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references test_sessions(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  score numeric(8,2) not null,
  max_score numeric(8,2) not null,
  attempted_count int not null,
  correct_count int not null,
  wrong_count int not null,
  elapsed_seconds int not null,
  accuracy numeric(5,2) not null,
  percentile numeric(5,2),
  created_at timestamptz not null default now()
);

create index if not exists idx_test_attempts_user_exam on test_attempts(user_id, exam_id, created_at desc);

create table if not exists test_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references test_attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  selected_index int,
  correct_index int not null,
  is_correct boolean not null,
  marks_awarded numeric(6,2) not null,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create table if not exists user_topic_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  attempt_count int not null default 0,
  correct_count int not null default 0,
  accuracy numeric(5,2) not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, exam_id, topic_id)
);

create index if not exists idx_user_topic_stats_exam_accuracy on user_topic_stats(user_id, exam_id, accuracy);

create table if not exists user_streaks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  current_streak int not null default 0,
  best_streak int not null default 0,
  last_active_date date,
  updated_at timestamptz not null default now()
);

create table if not exists daily_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  session_date date not null,
  test_session_id uuid references test_sessions(id),
  concept_material_id uuid references materials(id),
  streak_after_session int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, exam_id, session_date)
);

create table if not exists pricing_plans (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete set null,
  code text not null unique,
  title_ta text not null,
  title_en text not null,
  amount_paise int not null,
  duration_days int not null,
  is_active boolean not null default true,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  provider text not null,
  provider_order_id text not null,
  provider_payment_id text,
  item_type text not null,
  item_id uuid not null,
  amount_paise int not null,
  currency text not null default 'INR',
  status payment_status not null default 'created',
  metadata_json jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_order_id)
);

create index if not exists idx_transactions_user_status on transactions(user_id, status, created_at desc);

create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  item_type text not null,
  item_id uuid not null,
  transaction_id uuid not null references transactions(id) on delete cascade,
  status purchase_status not null default 'paid',
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id, status)
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan_id uuid not null references pricing_plans(id) on delete restrict,
  transaction_id uuid not null references transactions(id) on delete cascade,
  status subscription_status not null,
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_status on subscriptions(user_id, status, expires_at desc);

create table if not exists creator_submissions (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  title_ta text not null,
  title_en text,
  kind material_kind not null,
  cloudinary_public_id text not null,
  language_mode language_mode not null,
  price_paise int not null default 0,
  is_premium boolean not null default false,
  metadata_json jsonb not null default '{}'::jsonb,
  status content_status not null default 'review',
  review_notes text,
  reviewed_by uuid references users(id),
  reviewed_at timestamptz,
  published_material_id uuid references materials(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_creator_submissions_status on creator_submissions(status, created_at);

create table if not exists creator_earnings (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references users(id) on delete cascade,
  purchase_id uuid not null references transactions(id) on delete cascade,
  material_id uuid not null references materials(id) on delete cascade,
  gross_amount_paise int not null,
  creator_amount_paise int not null,
  platform_amount_paise int not null,
  status text not null default 'credited',
  created_at timestamptz not null default now()
);

create index if not exists idx_creator_earnings_creator on creator_earnings(creator_user_id, created_at desc);

create table if not exists creator_withdrawals (
  id uuid primary key default gen_random_uuid(),
  creator_user_id uuid not null references users(id) on delete cascade,
  amount_paise int not null,
  status withdrawal_status not null default 'requested',
  razorpay_payout_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_creator_withdrawals_creator on creator_withdrawals(creator_user_id, status, created_at desc);

create table if not exists material_access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  material_id uuid not null references materials(id) on delete cascade,
  signed_url_expires_at timestamptz,
  watermark_text text,
  created_at timestamptz not null default now()
);

create table if not exists integrity_violations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  material_id uuid references materials(id) on delete set null,
  violation_type text not null,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  channel text not null,
  template text not null,
  payload_json jsonb not null default '{}'::jsonb,
  status text not null default 'queued',
  created_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_users_updated_at on users;
create trigger trg_users_updated_at before update on users for each row execute function set_updated_at();

drop trigger if exists trg_exams_updated_at on exams;
create trigger trg_exams_updated_at before update on exams for each row execute function set_updated_at();

drop trigger if exists trg_subjects_updated_at on subjects;
create trigger trg_subjects_updated_at before update on subjects for each row execute function set_updated_at();

drop trigger if exists trg_topics_updated_at on topics;
create trigger trg_topics_updated_at before update on topics for each row execute function set_updated_at();

drop trigger if exists trg_materials_updated_at on materials;
create trigger trg_materials_updated_at before update on materials for each row execute function set_updated_at();

drop trigger if exists trg_questions_updated_at on questions;
create trigger trg_questions_updated_at before update on questions for each row execute function set_updated_at();

drop trigger if exists trg_pricing_plans_updated_at on pricing_plans;
create trigger trg_pricing_plans_updated_at before update on pricing_plans for each row execute function set_updated_at();

drop trigger if exists trg_transactions_updated_at on transactions;
create trigger trg_transactions_updated_at before update on transactions for each row execute function set_updated_at();

drop trigger if exists trg_subscriptions_updated_at on subscriptions;
create trigger trg_subscriptions_updated_at before update on subscriptions for each row execute function set_updated_at();

drop trigger if exists trg_creators_updated_at on creators;
create trigger trg_creators_updated_at before update on creators for each row execute function set_updated_at();

drop trigger if exists trg_creator_submissions_updated_at on creator_submissions;
create trigger trg_creator_submissions_updated_at before update on creator_submissions for each row execute function set_updated_at();

drop trigger if exists trg_creator_withdrawals_updated_at on creator_withdrawals;
create trigger trg_creator_withdrawals_updated_at before update on creator_withdrawals for each row execute function set_updated_at();

alter table users enable row level security;
alter table user_target_exams enable row level security;
alter table user_topic_stats enable row level security;
alter table user_streaks enable row level security;
alter table daily_sessions enable row level security;
alter table test_sessions enable row level security;
alter table test_attempts enable row level security;
alter table test_attempt_answers enable row level security;
alter table materials enable row level security;
alter table purchases enable row level security;
alter table subscriptions enable row level security;
alter table material_access_logs enable row level security;
alter table integrity_violations enable row level security;
alter table creator_earnings enable row level security;
alter table creator_withdrawals enable row level security;

create policy users_self_select on users
for select using (auth.uid() = id);

create policy user_target_exams_self on user_target_exams
for select using (auth.uid() = user_id);

create policy user_topic_stats_self on user_topic_stats
for select using (auth.uid() = user_id);

create policy user_streaks_self on user_streaks
for select using (auth.uid() = user_id);

create policy daily_sessions_self on daily_sessions
for select using (auth.uid() = user_id);

create policy test_sessions_self on test_sessions
for select using (auth.uid() = user_id);

create policy test_attempts_self on test_attempts
for select using (auth.uid() = user_id);

create policy test_attempt_answers_via_attempt on test_attempt_answers
for select using (
  exists (
    select 1 from test_attempts ta
    where ta.id = test_attempt_answers.attempt_id
      and ta.user_id = auth.uid()
  )
);

create policy purchases_self on purchases
for select using (auth.uid() = user_id);

create policy subscriptions_self on subscriptions
for select using (auth.uid() = user_id);

create policy material_access_logs_self on material_access_logs
for select using (auth.uid() = user_id);

create policy integrity_violations_self on integrity_violations
for select using (auth.uid() = user_id);

create policy creator_earnings_self on creator_earnings
for select using (auth.uid() = creator_user_id);

create policy creator_withdrawals_self on creator_withdrawals
for select using (auth.uid() = creator_user_id);

create policy materials_published_read on materials
for select using (status = 'published');
