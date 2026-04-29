import { NextRequest } from "next/server";
import { getLeaderboard } from "@/src/modules/tests/service";
import { getRedis } from "@/src/common/redis";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId");
    if (!examId) return fail("examId is required", 400);

    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const redis = getRedis();
    const cacheKey = `leaderboard:${examId}`;
    const cached = await redis.get(cacheKey);
    if (cached) return ok(JSON.parse(cached));

    const leaderboard = await getLeaderboard(examId, limit);
    await redis.setex(cacheKey, 60, JSON.stringify(leaderboard));

    return ok(leaderboard);
  } catch (error) {
    console.error("Leaderboard Error:", error);
    return fail("Failed to fetch leaderboard", 500);
  }
}
