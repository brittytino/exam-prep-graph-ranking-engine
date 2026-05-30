import { NextRequest } from "next/server";
import { logActivity } from "@/src/modules/activityLogs/activityLogsService.server";
import { getSession } from "@/src/common/auth";

export async function withActivityLog(
  request: NextRequest, 
  module: string, 
  action: string, 
  metadata: any = {}
) {
  try {
    const session = await getSession(request);
    const ipAddress = request.headers.get("x-forwarded-for") || request.ip || null;
    
    await logActivity({
      userId: session?.userId,
      action,
      module,
      metadata,
      ipAddress
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
    // We don't want to break the main request if logging fails
  }
}
