import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    
    // Fetch real notifications for the user
    const notifications = await db`
      SELECT id, title, body as message, type, is_read as "isRead", created_at as "createdAt", action_url as "actionUrl"
      FROM notifications
      WHERE user_id = ${session.sub}
      ORDER BY created_at DESC
      LIMIT 20
    `;

    const resultCount = await db`
      SELECT COUNT(*) as count 
      FROM notifications 
      WHERE user_id = ${session.sub} AND is_read = false
    ` as any[];
    const count = resultCount[0]?.count || 0;

    return NextResponse.json({
      success: true,
      data: {
        notifications,
        unreadCount: parseInt(count as string, 10)
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
