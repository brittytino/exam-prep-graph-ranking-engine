-- ═══════════════════════════════════════════════════
--  Migration 015 — Test Session Security
-- ═══════════════════════════════════════════════════

DO $$ BEGIN
  CREATE TYPE test_session_status AS ENUM ('active','submitted','expired','abandoned');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE test_sessions
  ADD COLUMN IF NOT EXISTS server_deadline  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS tab_fingerprint  VARCHAR(255),
  ADD COLUMN IF NOT EXISTS ip_address       INET,
  ADD COLUMN IF NOT EXISTS duration_minutes INT NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS status           test_session_status NOT NULL DEFAULT 'active';

-- Backfill status for existing completed sessions
UPDATE test_sessions SET status = 'submitted' WHERE completed_at IS NOT NULL AND status = 'active';

CREATE INDEX IF NOT EXISTS idx_test_sessions_user_status
  ON test_sessions(user_id, status) WHERE status = 'active';

-- Track disputed questions separately
ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS is_disputed BOOLEAN NOT NULL DEFAULT FALSE;
