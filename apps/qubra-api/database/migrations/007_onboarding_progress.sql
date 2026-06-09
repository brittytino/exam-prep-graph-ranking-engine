-- ═══════════════════════════════════════════════════
--  Migration 007 — Onboarding Progress (Resumability)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS onboarding_progress (
  user_id        UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  step_completed INT NOT NULL DEFAULT 0,
  step_1_data    JSONB,
  step_2_data    JSONB,
  step_3_data    JSONB,
  step_4_data    JSONB,
  completed_at   TIMESTAMPTZ,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
