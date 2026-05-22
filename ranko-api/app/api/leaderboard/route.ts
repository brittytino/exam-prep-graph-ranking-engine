import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { LeaderboardController } from "@/src/modules/leaderboard/leaderboardController";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    // Inject the caller's userId so the service can compute "my rank"
    const url = new URL(request.url);
    url.searchParams.set("userId", session.sub);
    return LeaderboardController.getLeaderboard(new NextRequest(url.toString(), { headers: request.headers }));
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}
