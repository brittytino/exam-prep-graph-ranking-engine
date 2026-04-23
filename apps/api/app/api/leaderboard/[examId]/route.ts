import { NextRequest } from "next/server";
import { getLeaderboard } from "@/src/modules/tests/service";
import { fail, ok } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  try {
    const params = await context.params;
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? "50");
    const rows = await getLeaderboard(params.examId, limit);
    return ok(rows);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch leaderboard", 400);
  }
}
