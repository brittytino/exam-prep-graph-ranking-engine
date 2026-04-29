import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    const examId = request.nextUrl.searchParams.get('examId');
    
    const leaderboard = await db`
      SELECT u.id, u.full_name, u.profile_picture_url, ta.accuracy, ta.score
      FROM test_attempts ta
      JOIN users u ON u.id = ta.user_id
      WHERE ta.exam_id = ${examId}
      ORDER BY ta.score DESC, ta.accuracy DESC
      LIMIT 100
    `;

    return NextResponse.json({ success: true, leaderboard });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
