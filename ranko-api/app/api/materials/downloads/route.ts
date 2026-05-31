import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listMaterialDownloads } from "@/src/modules/learning/service";
import { handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const searchParams = request.nextUrl.searchParams;
    const kind = searchParams.get("kind") || undefined;
    const page = Number(searchParams.get("page") ?? "1");
    const limit = Number(searchParams.get("limit") ?? "50");

    const result = await listMaterialDownloads(session.sub, { ...(kind ? { kind } : {}), page, limit });
    return ok(result, 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.totalPages,
    });
  } catch (error) {
    return handleError(error, "Failed to list downloads");
  }
}
