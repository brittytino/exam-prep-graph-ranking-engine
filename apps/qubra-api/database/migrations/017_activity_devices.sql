-- ═══════════════════════════════════════════════════
--  Migration 017 — Activity Logs + Streak Rewards + User Devices
-- ═══════════════════════════════════════════════════

-- Activity log for dashboard feed and analytics
CREATE TABLE IF NOT EXISTS activity_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type  VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50),
  entity_id   UUID,
  metadata    JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_created
  ON activity_logs(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_event_type
  ON activity_logs(event_type, created_at DESC);

-- Streak rewards (prevents double-crediting milestones)
CREATE TABLE IF NOT EXISTS streak_rewards (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_date  DATE NOT NULL,
  streak_days  INT NOT NULL,
  amount_paise INT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, reward_date)
);

-- User devices for session tracking and security
CREATE TABLE IF NOT EXISTS user_devices (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fingerprint TEXT NOT NULL,
  ip_address  TEXT,
  user_agent  TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, fingerprint)
);

CREATE INDEX IF NOT EXISTS idx_user_devices_user
  ON user_devices(user_id, last_seen_at DESC);
