import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { generateMaterialSignedUrl } from "@/src/modules/learning/service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    const signedUrl = await generateMaterialSignedUrl(session.sub, params.id);

    return NextResponse.json({ success: true, url: signedUrl });
  } catch (error: any) {
    console.error("Signed URL Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 403;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
