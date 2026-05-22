-- ═══════════════════════════════════════════════════
--  Migration 011 — Feature Flags + Audit Logs (Hash-Chained)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS feature_flags (
  key                VARCHAR(100) PRIMARY KEY,
  enabled            BOOLEAN NOT NULL DEFAULT FALSE,
  rollout_percentage INT NOT NULL DEFAULT 0 CHECK (rollout_percentage >= 0 AND rollout_percentage <= 100),
  target_segment     JSONB,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default feature flags
INSERT INTO feature_flags (key, enabled, rollout_percentage) VALUES
  ('referral_system', TRUE, 100),
  ('creator_marketplace', TRUE, 100),
  ('wallet_topup', TRUE, 100),
  ('live_mock_tests', FALSE, 0),
  ('ai_doubt_solver', FALSE, 0),
  ('group_study', FALSE, 0),
  ('offline_mode', FALSE, 0),
  ('whatsapp_notifications', FALSE, 0)
ON CONFLICT (key) DO NOTHING;

-- Tamper-evident audit logs (hash-chained)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id            BIGSERIAL PRIMARY KEY,
  admin_id      UUID NOT NULL,
  action        VARCHAR(100) NOT NULL,
  target_type   VARCHAR(50),
  target_id     UUID,
  payload       JSONB NOT NULL DEFAULT '{}'::JSONB,
  previous_hash VARCHAR(64),  -- SHA256 of previous row for chain integrity
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin
  ON admin_audit_logs(admin_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_target
  ON admin_audit_logs(target_type, target_id);
