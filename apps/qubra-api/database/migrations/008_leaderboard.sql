-- ═══════════════════════════════════════════════════
--  Migration 008 — Leaderboard System
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS leaderboard_profiles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id       UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  display_name  TEXT,
  avatar_url    TEXT,
  is_visible    BOOLEAN NOT NULL DEFAULT TRUE,
  daily_score   INT NOT NULL DEFAULT 0,
  weekly_score  INT NOT NULL DEFAULT 0,
  monthly_score INT NOT NULL DEFAULT 0,
  all_time_score INT NOT NULL DEFAULT 0,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, exam_id)
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_exam_weekly
  ON leaderboard_profiles(exam_id, weekly_score DESC);

CREATE INDEX IF NOT EXISTS idx_leaderboard_exam_monthly
  ON leaderboard_profiles(exam_id, monthly_score DESC);

CREATE INDEX IF NOT EXISTS idx_leaderboard_exam_daily
  ON leaderboard_profiles(exam_id, daily_score DESC);

CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id        UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  week_start     DATE NOT NULL,
  week_end       DATE NOT NULL,
  top_users_json JSONB NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_snapshots_exam_week
  ON leaderboard_snapshots(exam_id, week_start DESC);
