import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listMaterials } from "@/src/modules/learning/service";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId") || undefined;
    const topicId = searchParams.get("topicId") || undefined;
    const kind = (searchParams.get("kind") as "pdf" | "note" | "video" | "concept" | undefined) || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const result = await listMaterials({ examId, topicId, kind, page, limit });
    return ok(result);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("List Materials Error:", error);
    return fail("Failed to fetch materials", 500);
  }
}
