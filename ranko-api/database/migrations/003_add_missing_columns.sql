-- ═══════════════════════════════════════════════════
--  Ranko — Migration 003: Missing columns & indexes
-- ═══════════════════════════════════════════════════

-- Add last_heartbeat to test_sessions for proctoring
ALTER TABLE test_sessions ADD COLUMN IF NOT EXISTS last_heartbeat TIMESTAMPTZ DEFAULT NOW();

-- Add violation count tracking to test_sessions
ALTER TABLE test_sessions ADD COLUMN IF NOT EXISTS violation_count INT NOT NULL DEFAULT 0;

-- Add index for heartbeat monitoring
CREATE INDEX IF NOT EXISTS idx_test_sessions_active ON test_sessions(completed_at, last_heartbeat) WHERE completed_at IS NULL;

-- Ensure Elasticsearch-friendly indexes
CREATE INDEX IF NOT EXISTS idx_materials_status_created ON materials(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_exam_active ON questions(exam_id, is_active);
CREATE INDEX IF NOT EXISTS idx_user_topic_stats_user_exam ON user_topic_stats(user_id, exam_id, accuracy);

-- Add index for creator earnings queries
CREATE INDEX IF NOT EXISTS idx_creator_earnings_creator ON creator_earnings(creator_user_id, created_at DESC);

-- Add index for notification logs
CREATE INDEX IF NOT EXISTS idx_notification_logs_user ON notification_logs(user_id, sent_at DESC);
