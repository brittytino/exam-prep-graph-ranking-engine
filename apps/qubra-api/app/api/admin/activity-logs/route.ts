import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listActivityLogs } from "@/src/modules/activityLogs/activityLogsService.server";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "50", 10);
    const offset = parseInt(url.searchParams.get("offset") || "0", 10);
    
    const logs = await listActivityLogs(limit, offset);
    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}
