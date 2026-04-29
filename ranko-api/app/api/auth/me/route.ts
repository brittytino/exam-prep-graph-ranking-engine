import { NextRequest } from "next/server";
import { requireSession, getProfileFromSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const profile = await getProfileFromSession(session.sub);

    if (!profile) {
      return fail("User not found", 404);
    }

    const [streak] = await db`
      SELECT current_streak, best_streak, last_active_date
      FROM user_streaks
      WHERE user_id = ${session.sub}
      LIMIT 1
    `;

    const [targetExams] = await db`
      SELECT e.id, e.code, e.name_ta, e.name_en
      FROM user_target_exams ute
      JOIN exams e ON e.id = ute.exam_id
      WHERE ute.user_id = ${session.sub}
    `;

    return ok({
      id: profile.id,
      email: session.email,
      fullName: profile.full_name,
      role: profile.role,
      locale: profile.locale,
      profilePictureUrl: profile.profile_picture_url,
      streak: streak
        ? { currentStreak: streak.current_streak, bestStreak: streak.best_streak, lastActiveDate: streak.last_active_date }
        : null,
      targetExams: targetExams || [],
    });
  } catch (error) {
    if (error.message === "Unauthorized") {
      return fail("Unauthorized", 401);
    }
    console.error("Get Profile Error:", error);
    return fail("Failed to fetch profile", 500);
  }
}
