import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const [streak] = await db`
      SELECT current_streak, best_streak, last_active_date
      FROM user_streaks
      WHERE user_id = ${session.sub}
      LIMIT 1
    `;

    return ok({
      currentStreak: streak?.current_streak || 0,
      bestStreak: streak?.best_streak || 0,
      lastActiveDate: streak?.last_active_date,
    });
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Streak Error:", error);
    return fail("Failed to fetch streak", 500);
  }
}
