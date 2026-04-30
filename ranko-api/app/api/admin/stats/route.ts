import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getSystemStats } from "@/src/modules/admin/service";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const stats = await getSystemStats();
    return ok(stats);
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
