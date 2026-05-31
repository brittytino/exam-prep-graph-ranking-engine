import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getMaterialAccessLink } from "@/src/modules/media/service";
import { handleError, ok } from "@/src/common/http";
import { assertRateLimit, RATE_LIMITS } from "@/src/common/rate-limit";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const { id: materialId } = await params;
    await assertRateLimit(`materials:access:${session.sub}`, RATE_LIMITS.MATERIAL_ACCESS.limit, RATE_LIMITS.MATERIAL_ACCESS.window);

    const result = await getMaterialAccessLink({
      userId: session.sub,
      materialId: materialId
    });
    return ok(result);
  } catch (error) {
    return handleError(error, "Failed to generate access link");
  }
}
