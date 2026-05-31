import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    
    // Mock notifications
    const notifications = [
      {
        id: "notif_1",
        title: "Test Results Available",
        message: "Your results for 'Polity - Chapter 3' are ready. You scored 85%!",
        type: "success",
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
      },
      {
        id: "notif_2",
        title: "Revision Reminder",
        message: "You have 15 cards due for review today in your Revision Center.",
        type: "info",
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      },
      {
        id: "notif_3",
        title: "Subscription Expiring Soon",
        message: "Your Premium plan expires in 3 days. Renew now to avoid interruption.",
        type: "warning",
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
      }
    ];

    return NextResponse.json({
      success: true,
      data: {
        notifications,
        unreadCount: 2
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
