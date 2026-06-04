import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { fail, handleError, ok } from "@/src/common/http";

interface StreakRow {
  current_streak: number;
  best_streak: number;
  last_active_date: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const [streak] = await (db`
      SELECT current_streak, best_streak, last_active_date
      FROM user_streaks
      WHERE user_id = ${session.sub}
      LIMIT 1
    ` as Promise<StreakRow[]>);

    return ok({
      currentStreak: streak?.current_streak || 0,
      bestStreak: streak?.best_streak || 0,
      lastActiveDate: streak?.last_active_date,
    });
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
