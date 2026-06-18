import { db } from "@/src/common/db";

import { 
  DashboardStreakRowSchema,
  DashboardAttemptRowSchema,
  DashboardWeakTopicRowSchema,
  DashboardDailySessionRowSchema,
  UpcomingTestRowSchema,
  ConceptOfDayRowSchema
} from "@qubra/shared";
import { z } from "zod";

type DashboardStreakRow = ReturnType<typeof DashboardStreakRowSchema.parse>;
type DashboardAttemptRow = ReturnType<typeof DashboardAttemptRowSchema.parse>;
type DashboardWeakTopicRow = ReturnType<typeof DashboardWeakTopicRowSchema.parse>;
type DashboardDailySessionRow = ReturnType<typeof DashboardDailySessionRowSchema.parse>;
type UpcomingTestRow = ReturnType<typeof UpcomingTestRowSchema.parse>;
type ConceptOfDayRow = ReturnType<typeof ConceptOfDayRowSchema.parse>;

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

  // Get upcoming tests (Exams coming up)
  const upcomingTests = await (db`
    SELECT 
      id as exam_id,
      id,
      name_en as title,
      name_ta as subtitle,
      TO_CHAR(exam_date, 'MON') as month,
      TO_CHAR(exam_date, 'DD') as date
    FROM exams
    WHERE exam_date > NOW() AND is_active = true
    ORDER BY exam_date ASC
    LIMIT 3
  ` as Promise<UpcomingTestRow[]>);

  // Get concept of the day (A random concept material for the user's exam)
  let conceptQuery = db`
    SELECT m.id, m.title_en, m.title_ta, s.name_en as subject_en, s.name_ta as subject_ta
    FROM materials m
    JOIN topics t ON t.id = m.topic_id
    JOIN subjects s ON s.id = t.subject_id
    WHERE s.exam_id = ${examId} AND m.kind = 'concept' AND m.status = 'published'
    ORDER BY RANDOM()
    LIMIT 1
  `;
  
  if (dailySession?.concept_material_id) {
    conceptQuery = db`
      SELECT m.id, m.title_en, m.title_ta, s.name_en as subject_en, s.name_ta as subject_ta
      FROM materials m
      JOIN topics t ON t.id = m.topic_id
      JOIN subjects s ON s.id = t.subject_id
      WHERE m.id = ${dailySession.concept_material_id}
      LIMIT 1
    `;
  }
  
  const [conceptOfDay] = await (conceptQuery as unknown as Promise<ConceptOfDayRow[]>);

  // Get aggregated stats
  const [stats] = await db`
    SELECT 
      COUNT(*) as total_tests,
      COALESCE(AVG(score), 0) as avg_score,
      COALESCE(AVG(accuracy), 0) as avg_accuracy
    FROM test_attempts
    WHERE user_id = ${userId} AND exam_id = ${examId}
  `;

  return {
    streak: streak || { current_streak: 0, best_streak: 0, last_active_date: null },
    recentAttempts,
    weakTopics,
    dailySession: dailySession || null,
    upcomingTests,
    conceptOfDay: conceptOfDay || null,
    overallStats: {
      totalTests: Number(stats?.['total_tests'] || 0),
      avgScore: Math.round(Number(stats?.['avg_score'] || 0)),
      avgAccuracy: Math.round(Number(stats?.['avg_accuracy'] || 0)),
    }
  };
}
