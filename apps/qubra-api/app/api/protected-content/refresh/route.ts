import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { refreshViewerSession } from "@/src/modules/protected-content/protectedContentService.server";
import { RefreshSessionDto } from "@/src/modules/protected-content/protectedContentSchema";
import { ViewerSessionExpiredError } from "@/src/modules/protected-content/protectedContentErrors";
import { handleError, ok, fail } from "@/src/common/http";
import { NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await requireSession(request);

    const body = await request.json();
    const dto = RefreshSessionDto.safeParse(body);
    if (!dto.success) return fail("Invalid request body", 400);

    const result = await refreshViewerSession(dto.data);
    return ok(result);
  } catch (error) {
    if (error instanceof ViewerSessionExpiredError) {
      return NextResponse.json({ error: error.message, code: "SESSION_EXPIRED" }, { status: 401 });
    }
    return handleError(error, "Failed to refresh viewer session");
  }
}
