-- Migration: 018_scale_partitioning
-- Description: Scale preparation with composite indexes, materialized views, and partitioning.

-- 1. Composite Indexes for Scale
CREATE INDEX IF NOT EXISTS idx_material_access_logs_material_created 
  ON material_access_logs(material_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_integrity_violations_user_created 
  ON integrity_violations(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_integrity_violations_type_severity 
  ON integrity_violations(violation_type, severity, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_event_type_created 
  ON activity_logs(event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_entity_type_id 
  ON activity_logs(entity_type, entity_id);

-- 2. Materialized View for Leaderboard Snapshots
-- Instead of heavy aggregation queries, we create a materialized view for real-time leaderboards.
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_leaderboard_global AS
SELECT 
  user_id,
  exam_id,
  SUM(daily_score) as total_daily_score,
  SUM(weekly_score) as total_weekly_score,
  SUM(monthly_score) as total_monthly_score,
  SUM(all_time_score) as total_all_time_score
FROM leaderboard_profiles
WHERE is_visible = true
GROUP BY user_id, exam_id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_leaderboard_global_user_exam 
  ON mv_leaderboard_global(user_id, exam_id);

-- Note on Partitioning: 
-- Postgres requires dropping the table to convert it to partitioned. 
-- For `activity_logs`, we rename the old table and create a new partitioned one.

BEGIN;

-- Partitioning Activity Logs (Range by Month)
ALTER TABLE activity_logs RENAME TO activity_logs_old;

CREATE TABLE activity_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Create initial partitions
CREATE TABLE activity_logs_y2026m05 PARTITION OF activity_logs
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE TABLE activity_logs_y2026m06 PARTITION OF activity_logs
    FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

-- Migrate old data
INSERT INTO activity_logs SELECT * FROM activity_logs_old;

-- Drop old table
DROP TABLE activity_logs_old;

-- Recreate foreign keys and indexes for partitioned table
ALTER TABLE activity_logs
    ADD CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

CREATE INDEX idx_activity_logs_user_created ON activity_logs(user_id, created_at DESC);
CREATE INDEX idx_activity_logs_event_created ON activity_logs(event_type, created_at DESC);

COMMIT;
