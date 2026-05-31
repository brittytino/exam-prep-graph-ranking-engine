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

  // 1. Fetch Streak (live is fine since it's just one row)
  const streakRows = await db`
    SELECT current_streak, best_streak, last_active_date 
    FROM user_streaks 
    WHERE user_id = ${userId} 
    LIMIT 1
  ` as StreakRow[];
  const streakRes = streakRows[0] || { current_streak: 0, best_streak: 0, last_active_date: null };

  // 2. Fetch latest UserAnalyticsSnapshot
  const snapshot = await db`
    SELECT score, accuracy, time_spent_seconds, weak_topics_json, mastery_json
    FROM user_analytics_snapshots
    WHERE user_id = ${userId} AND interval = 'daily'
    ORDER BY date DESC
    LIMIT 1
  `;

  let weakTopics = [];
  let overallAccuracy = 0;
  let score = 0;
  
  if (snapshot.length > 0) {
    const snap = snapshot[0] as any;
    overallAccuracy = Number(snap.accuracy || 0);
    score = Number(snap.score || 0);
    weakTopics = (snap.weak_topics_json || []).map((item: any) => ({
      topicId: item.topic_id || item.name_en, // Note: snapshot saved name_en, mapping for UI
      accuracy: item.accuracy,
      attemptCount: item.attempt_count || 0,
      nameTa: item.name_ta || item.name_en,
      nameEn: item.name_en
    }));
  }

  // 3. Fetch recent attempts for the graph
  const attemptsRows = await db`
    SELECT score, max_score, accuracy, created_at 
    FROM test_attempts 
    WHERE user_id = ${userId} 
    AND exam_id = ${examId} 
    ORDER BY created_at DESC 
    LIMIT 30
  ` as TestAttemptAnalyticsRow[];

  const response = {
    streak: streakRes,
    weakTopics,
    recentAttempts: attemptsRows || [],
    overallAccuracy,
    score
  };

  try {
    const redis = getRedis();
    await redis.set(cacheKey, JSON.stringify(response), "EX", DASHBOARD_TTL_SECONDS);
  } catch (error) {
    console.error("Dashboard cache write skipped", { userId, examId });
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

