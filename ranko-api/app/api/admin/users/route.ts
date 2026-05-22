import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { AdminController } from "@/src/modules/admin/adminController";

async function requireAdmin(request: NextRequest) {
  return requireSession(request, ["admin"]);
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return AdminController.listUsers(request);
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(request);
    return AdminController.updateUserRole(request);
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}
