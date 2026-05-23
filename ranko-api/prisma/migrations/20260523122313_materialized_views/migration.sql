-- Create materialized view for Daily User Analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_daily_user_analytics AS
SELECT
  user_id,
  DATE(created_at) AS activity_date,
  COUNT(id) AS total_attempts,
  SUM(correct_count) AS total_correct,
  SUM(attempted_count) AS total_answered,
  AVG(accuracy) AS avg_accuracy
FROM test_attempts
GROUP BY user_id, DATE(created_at);

-- Create a unique index to allow concurrent refreshing
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_daily_user_analytics_unique 
ON mv_daily_user_analytics (user_id, activity_date);

-- Create materialized view for Exam Subject Performance
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_exam_subject_performance AS
SELECT
  a.exam_id,
  ans.topic_id,
  DATE(a.created_at) AS activity_date,
  COUNT(ans.id) AS questions_attempted,
  SUM(CASE WHEN ans.is_correct THEN 1 ELSE 0 END) AS correct_answers
FROM test_attempts a
JOIN test_attempt_answers ans ON a.id = ans.attempt_id
GROUP BY a.exam_id, ans.topic_id, DATE(a.created_at);

-- Create unique index
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_exam_subject_performance_unique
ON mv_exam_subject_performance (exam_id, topic_id, activity_date);