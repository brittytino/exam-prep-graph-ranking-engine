import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { LeaderboardController } from "@/src/modules/leaderboard/leaderboardController";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    // Inject examId from path param into query string, userId from session
    const url = new URL(request.url);
    url.searchParams.set("examId", params.examId);
    url.searchParams.set("userId", session.sub);
    return LeaderboardController.getLeaderboard(new NextRequest(url.toString(), { headers: request.headers }));
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}