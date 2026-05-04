import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { generateMaterialSignedUrl } from "@/src/modules/learning/service";
import { handleError, ok } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    const signedUrl = await generateMaterialSignedUrl(session.sub, params.id);

    return ok({ url: signedUrl });
  } catch (error) {
    return handleError(error, "Failed to generate signed URL");
  }
}
