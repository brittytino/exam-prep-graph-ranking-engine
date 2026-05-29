-- Materialized View for Leaderboard Analytics Offloading
-- This allows complex ranking and aggregation without locking the primary test_attempt_answers tables.

CREATE MATERIALIZED VIEW mv_global_leaderboard AS
SELECT 
    u.id AS user_id,
    u.username,
    e.id AS exam_id,
    COALESCE(SUM(ts.accuracy), 0) AS total_score,
    COUNT(ts.id) AS tests_taken,
    MAX(ts.created_at) AS last_activity
FROM users u
JOIN test_sessions ts ON ts.user_id = u.id
JOIN exams e ON ts.exam_id = e.id
WHERE ts.status = 'COMPLETED'
GROUP BY u.id, u.username, e.id;

CREATE UNIQUE INDEX idx_mv_global_leaderboard_user_exam ON mv_global_leaderboard(user_id, exam_id);
CREATE INDEX idx_mv_global_leaderboard_score ON mv_global_leaderboard(exam_id, total_score DESC);

-- Materialized View for Concept Mastery Aggregations
-- Offloads the heavy JOINs required to calculate district/state-level mastery averages.

CREATE MATERIALIZED VIEW mv_concept_mastery_stats AS
SELECT 
    cm.topic_id,
    t.subject_id,
    AVG(cm.mastery_score) AS avg_mastery,
    COUNT(cm.user_id) AS total_students_tested,
    MIN(cm.mastery_score) AS min_mastery,
    MAX(cm.mastery_score) AS max_mastery
FROM concept_mastery cm
JOIN topics t ON cm.topic_id = t.id
GROUP BY cm.topic_id, t.subject_id;

CREATE UNIQUE INDEX idx_mv_concept_mastery_topic ON mv_concept_mastery_stats(topic_id);
CREATE INDEX idx_mv_concept_mastery_subject ON mv_concept_mastery_stats(subject_id);

-- Refresh strategy: A CRON worker (BullMQ) will execute the following concurrently every hour:
-- REFRESH MATERIALIZED VIEW CONCURRENTLY mv_global_leaderboard;
-- REFRESH MATERIALIZED VIEW CONCURRENTLY mv_concept_mastery_stats;
