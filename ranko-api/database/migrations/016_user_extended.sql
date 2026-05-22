-- ═══════════════════════════════════════════════════
--  Migration 016 — Extended User Columns
-- ═══════════════════════════════════════════════════

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS username              TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS phone                 TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_opt_in       BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS daily_goal_minutes    INT NOT NULL DEFAULT 60,
  ADD COLUMN IF NOT EXISTS onboarding_completed  BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_suspended          BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS suspended_at          TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS suspended_by          UUID REFERENCES users(id);

-- Add exam_date to exams for countdown feature
ALTER TABLE exams
  ADD COLUMN IF NOT EXISTS exam_date DATE;
