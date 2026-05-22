import { NextRequest } from "next/server";
import prisma from "@/src/common/prisma";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  try {
    const params = await context.params;
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? "50");
    const leaderboard = await prisma.leaderboardProfile.findMany({
      where: { examId: params.examId, isVisible: true },
      orderBy: { weeklyScore: "desc" },
      take: Math.min(limit, 100),
      include: {
        user: { select: { fullName: true, profilePictureUrl: true } },
      },
    });
    return ok(leaderboard);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}