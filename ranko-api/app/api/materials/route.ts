import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listMaterials } from "@/src/modules/learning/service";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId") || undefined;
    const topicId = searchParams.get("topicId") || undefined;
    const kind = (searchParams.get("kind") as "pdf" | "note" | "video" | "concept" | undefined) || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const opts: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number } = { page, limit };
    if (examId !== undefined) opts.examId = examId;
    if (topicId !== undefined) opts.topicId = topicId;
    if (kind !== undefined) opts.kind = kind;

    const result = await listMaterials(opts);
    return ok(result);
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
