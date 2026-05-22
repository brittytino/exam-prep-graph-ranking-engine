import { getRedis } from "@/src/common/redis";
import { db } from "@/src/common/db";

const DASHBOARD_TTL_SECONDS = 300;

export interface StreakRow {
  current_streak: number;
  best_streak: number;
  last_active_date: Date | string | null;
}

export interface WeakTopicRow {
  topic_id: string;
  accuracy: number;
  attempt_count: number;
  name_ta: string;
  name_en: string | null;
}

export interface TestAttemptAnalyticsRow {
  score: number;
  max_score: number;
  accuracy: number;
  created_at: Date;
}

function dashboardCacheKey(userId: string, examId: string) {
  return `dashboard:${userId}:${examId}`;
}

export async function getUserDashboard(userId: string, examId: string) {
  const cacheKey = dashboardCacheKey(userId, examId);
  try {
    const redis = getRedis();
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as unknown;
    }
  } catch (error) {
    console.error("Dashboard cache read skipped", {
      userId,
      examId,
      error: error instanceof Error ? error.message : "unknown"
    });
  }

  const [streakRows, weakTopicsRows, attemptsRows] = await Promise.all([
    db`
      SELECT current_streak, best_streak, last_active_date 
      FROM user_streaks 
      WHERE user_id = ${userId} 
      LIMIT 1
    ` as Promise<StreakRow[]>,
    db`
      SELECT uts.topic_id, uts.accuracy, uts.attempt_count, t.name_ta, t.name_en 
      FROM user_topic_stats uts
      LEFT JOIN topics t ON t.id = uts.topic_id
      WHERE uts.user_id = ${userId} 
      AND uts.exam_id = ${examId} 
      ORDER BY uts.accuracy ASC 
      LIMIT 5
    ` as Promise<WeakTopicRow[]>,
    db`
      SELECT score, max_score, accuracy, created_at 
      FROM test_attempts 
      WHERE user_id = ${userId} 
      AND exam_id = ${examId} 
      ORDER BY created_at DESC 
      LIMIT 30
    ` as Promise<TestAttemptAnalyticsRow[]>
  ]);

  const streakRes = streakRows[0] || { current_streak: 0, best_streak: 0, last_active_date: null };
  const attempts = attemptsRows || [];
  const overallAccuracy = attempts.length
    ? attempts.reduce((sum, item) => sum + Number(item.accuracy ?? 0), 0) / attempts.length
    : 0;

  const response = {
    streak: streakRes,
    weakTopics: (weakTopicsRows || []).map((item) => ({
      topicId: item.topic_id,
      accuracy: item.accuracy,
      attemptCount: item.attempt_count,
      nameTa: item.name_ta,
      nameEn: item.name_en
    })),
    recentAttempts: attempts,
    overallAccuracy
  };

  try {
    const redis = getRedis();
    await redis.set(cacheKey, JSON.stringify(response), "EX", DASHBOARD_TTL_SECONDS);
  } catch (error) {
    console.error("Dashboard cache write skipped", {
      userId,
      examId,
      error: error instanceof Error ? error.message : "unknown"
    });
  }

  return response;
}

export async function invalidateDashboardCache(userId: string, examId: string) {
  try {
    const redis = getRedis();
    await redis.del(dashboardCacheKey(userId, examId));
  } catch (error) {
    console.error("Dashboard cache invalidate skipped", {
      userId,
      examId,
      error: error instanceof Error ? error.message : "unknown"
    });
  }
}

