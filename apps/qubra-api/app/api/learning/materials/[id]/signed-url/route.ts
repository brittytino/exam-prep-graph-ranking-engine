import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { MaterialsController } from "@/src/modules/materials/materialsController";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    return MaterialsController.getSignedUrl(session.sub, params.id);
  } catch {
    return fail("Unauthorized", 401, "UNAUTHORIZED");
  }
}
