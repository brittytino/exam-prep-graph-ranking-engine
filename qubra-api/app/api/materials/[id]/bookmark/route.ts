import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { toggleMaterialBookmark } from "@/src/modules/learning/service";
import { handleError, ok } from "@/src/common/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession(request);
    const { id: materialId } = await params;

    const result = await toggleMaterialBookmark(session.sub, materialId);
    return ok(result);
  } catch (error) {
    return handleError(error, "Failed to toggle bookmark");
  }
}
