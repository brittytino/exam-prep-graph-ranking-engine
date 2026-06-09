import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { updateMaterialProgress } from "@/src/modules/learning/service";
import { handleError, ok } from "@/src/common/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession(request);
    const { id: materialId } = await params;
    
    const body = await request.json();
    const { lastPageRead, totalPages, completed } = body;

    const result = await updateMaterialProgress(session.sub, materialId, lastPageRead, totalPages, completed);
    return ok(result);
  } catch (error) {
    return handleError(error, "Failed to update progress");
  }
}
