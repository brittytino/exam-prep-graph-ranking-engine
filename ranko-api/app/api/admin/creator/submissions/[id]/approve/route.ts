import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { AdminController } from "@/src/modules/admin/adminController";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(request, ["admin"]);
    const params = await context.params;
    return AdminController.approveCreatorSubmission(request, params.id);
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}