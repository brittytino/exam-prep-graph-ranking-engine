import { NextRequest } from "next/server";
import prisma from "@/src/common/prisma";
import { getRedis } from "@/src/common/redis";
import { fail, handleError, ok } from "@/src/common/http";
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

    const leaderboard = await prisma.leaderboardProfile.findMany({
      where: { examId, isVisible: true },
      orderBy: { weeklyScore: "desc" },
      take: Math.min(limit, 100),
      include: {
        user: { select: { fullName: true, profilePictureUrl: true } },
      },
    });
    await redis.setex(cacheKey, 60, JSON.stringify(leaderboard));

    return ok(leaderboard);
  } catch (error) {
    return handleError(error, "Failed to fetch leaderboard");
  }
}
