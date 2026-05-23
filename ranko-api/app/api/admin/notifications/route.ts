import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { AdminController } from "@/src/modules/admin/adminController";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return AdminController.listNotifications();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
