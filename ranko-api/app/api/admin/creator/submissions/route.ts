import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";import { listPendingCreatorSubmissions } from "@/src/modules/creator-economy/service";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const rows = await listPendingCreatorSubmissions();
    return ok(rows);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}