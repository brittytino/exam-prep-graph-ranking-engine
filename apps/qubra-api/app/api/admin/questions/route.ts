import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { AdminController } from "@/src/modules/admin/adminController";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return AdminController.listQuestions(request);
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}
