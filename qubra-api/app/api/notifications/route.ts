import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { Effect } from "effect";
import { prisma as db } from "@/src/common/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    
    // We fetch recent notifications for the user
    const notifications = await db.notification.findMany({
      where: { userId: session['userId'] as string },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    
    const unreadCount = await db.notification.count({
      where: { userId: session['userId'] as string, isRead: false }
    });

    return NextResponse.json({ success: true, notifications, unreadCount });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg === "Unauthorized") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    console.error("Failed to fetch notifications:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
