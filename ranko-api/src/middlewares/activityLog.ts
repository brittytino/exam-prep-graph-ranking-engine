import { NextRequest } from "next/server";
import { logActivity } from "@/src/modules/activityLogs/activityLogsService.server";
import { getSessionFromRequest } from "@/src/common/auth";

export async function withActivityLog(
  request: NextRequest, 
  module: string, 
  action: string, 
  metadata: any = {}
) {
  try {
    const session = await getSessionFromRequest(request);
    const ipAddress = request.headers.get("x-forwarded-for") || null;
    
    await logActivity({
      userId: session?.sub ?? null,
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
