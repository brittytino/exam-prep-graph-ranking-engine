import { getRedis } from "@/src/common/redis";
import { supabaseAdmin } from "@/src/common/supabase-admin";

const DASHBOARD_TTL_SECONDS = 300;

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

  const [streakRes, weakTopicsRes, attemptsRes] = await Promise.all([
    supabaseAdmin
      .from("user_streaks")
      .select("current_streak,best_streak,last_active_date")
      .eq("user_id", userId)
      .maybeSingle(),
    supabaseAdmin
      .from("user_topic_stats")
      .select("topic_id,accuracy,attempt_count,topics(name_ta,name_en)")
      .eq("user_id", userId)
      .eq("exam_id", examId)
      .order("accuracy", { ascending: true })
      .limit(5),
    supabaseAdmin
      .from("test_attempts")
      .select("score,max_score,accuracy,created_at")
      .eq("user_id", userId)
      .eq("exam_id", examId)
      .order("created_at", { ascending: false })
      .limit(30)
  ]);

  const attempts = attemptsRes.data ?? [];
  const overallAccuracy = attempts.length
    ? attempts.reduce((sum, item) => sum + Number(item.accuracy ?? 0), 0) / attempts.length
    : 0;

  const response = {
    streak: streakRes.data ?? { current_streak: 0, best_streak: 0 },
    weakTopics: (weakTopicsRes.data ?? []).map((item) => ({
      topicId: item.topic_id,
      accuracy: item.accuracy,
      attemptCount: item.attempt_count,
      nameTa:
        Array.isArray(item.topics) && item.topics.length ? (item.topics[0] as { name_ta?: string }).name_ta : null,
      nameEn:
        Array.isArray(item.topics) && item.topics.length ? (item.topics[0] as { name_en?: string }).name_en : null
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
