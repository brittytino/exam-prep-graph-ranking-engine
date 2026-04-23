import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { getMaterialAccessLink } from "@/src/modules/media/service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ materialId: string }> }
) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const params = await context.params;

    const result = await getMaterialAccessLink({
      userId: session.sub,
      materialId: params.materialId
    });

    return ok(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to fetch material access";
    const status = message === "Payment required" ? 402 : 400;
    return fail(message, status);
  }
}
