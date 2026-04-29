import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getSystemStats } from "@/src/modules/admin/service";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const stats = await getSystemStats();
    return ok(stats);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Admin Stats Error:", error);
    return fail("Failed to fetch stats", 500);
  }
}
