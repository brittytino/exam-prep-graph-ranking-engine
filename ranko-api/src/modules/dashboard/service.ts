import { db } from "@/src/common/db";

export interface DashboardStreakRow {
  current_streak: number;
  best_streak: number;
  last_active_date: Date | string | null;
}

export interface DashboardAttemptRow {
  id: string;
  score: number;
  max_score: number;
  accuracy: number;
  created_at: Date;
}

export interface DashboardWeakTopicRow {
  id: string;
  name_ta: string;
  name_en: string | null;
  accuracy: number;
  attempt_count: number;
}

export interface DashboardDailySessionRow {
  id: string;
  test_session_id: string | null;
  concept_material_id: string | null;
  streak_after_session: number | null;
}

export async function getDashboardData(userId: string, examId: string) {
  // Get user streak
  const [streak] = await (db`
    SELECT current_streak, best_streak, last_active_date
    FROM user_streaks
    WHERE user_id = ${userId}
    LIMIT 1
  ` as Promise<DashboardStreakRow[]>);

  // Get recent attempts
  const recentAttempts = await (db`
    SELECT id, score, max_score, accuracy, created_at
    FROM test_attempts
    WHERE user_id = ${userId} AND exam_id = ${examId}
    ORDER BY created_at DESC
    LIMIT 5
  ` as Promise<DashboardAttemptRow[]>);

  // Get topic-wise performance (top 5 weak topics)
  const weakTopics = await (db`
    SELECT t.id, t.name_ta, t.name_en, uts.accuracy, uts.attempt_count
    FROM user_topic_stats uts
    JOIN topics t ON t.id = uts.topic_id
    WHERE uts.user_id = ${userId} AND uts.exam_id = ${examId}
    ORDER BY uts.accuracy ASC, uts.attempt_count DESC
    LIMIT 5
  ` as Promise<DashboardWeakTopicRow[]>);

  // Get today's daily session status
  const today = new Date().toISOString().split('T')[0] ?? '';
  const [dailySession] = await (db`
    SELECT id, test_session_id, concept_material_id, streak_after_session
    FROM daily_sessions
    WHERE user_id = ${userId} AND exam_id = ${examId} AND session_date = ${today}
    LIMIT 1
  ` as Promise<DashboardDailySessionRow[]>);

  return {
    streak: streak || { current_streak: 0, best_streak: 0, last_active_date: null },
    recentAttempts,
    weakTopics,
    dailySession: dailySession || null
  };
}

