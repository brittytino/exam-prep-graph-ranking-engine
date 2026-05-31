import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "50", 10);
    const offset = parseInt(url.searchParams.get("offset") || "0", 10);

    // Surface platform-wide broadcast notifications as newsletter records
    const newsletters = await db`
      SELECT 
        n.id,
        n.title,
        n.body,
        n.kind,
        n.created_at,
        COUNT(DISTINCT n2.user_id) as recipient_count
      FROM notifications n
      LEFT JOIN notifications n2 ON n2.title = n.title AND n2.created_at::date = n.created_at::date
      WHERE n.kind IN ('announcement', 'system', 'info')
      GROUP BY n.id, n.title, n.body, n.kind, n.created_at
      ORDER BY n.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [countRow] = await db`
      SELECT COUNT(DISTINCT title) as total 
      FROM notifications 
      WHERE kind IN ('announcement', 'system', 'info')
    ` as any[];

    return NextResponse.json({
      success: true,
      data: newsletters,
      total: Number(countRow?.total ?? 0),
      limit,
      offset,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const { title, body } = await request.json();

    if (!title || !body) {
      return NextResponse.json({ success: false, error: "Title and body are required" }, { status: 400 });
    }

    // Get all active user IDs to broadcast to
    const users = await db`SELECT id FROM users WHERE is_banned = false LIMIT 5000`;

    if (users.length === 0) {
      return NextResponse.json({ success: true, data: { sent: 0, message: "No active users found" } });
    }

    // Insert notification for all users using batch insert
    const values = users.map((u: any) => ({ userId: u.id, title, body, kind: 'announcement' }));
    
    await db`
      INSERT INTO notifications (user_id, title, body, kind)
      SELECT * FROM UNNEST(
        ${users.map((u: any) => u.id)}::uuid[],
        ${Array(users.length).fill(title)}::text[],
        ${Array(users.length).fill(body)}::text[],
        ${Array(users.length).fill('announcement')}::text[]
      ) AS t(user_id, title, body, kind)
    `;

    return NextResponse.json({ success: true, data: { sent: users.length } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}

