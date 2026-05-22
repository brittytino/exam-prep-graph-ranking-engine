import { NextRequest } from "next/server";
import { listMaterials } from "@/src/modules/learning/service";
import { ok, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const topicId = request.nextUrl.searchParams.get('topicId') || undefined;
    const examId = request.nextUrl.searchParams.get('examId') || undefined;

    const opts: { topicId?: string; examId?: string } = {};
    if (topicId !== undefined) opts.topicId = topicId;
    if (examId !== undefined) opts.examId = examId;

    const result = await listMaterials(opts);
    
    return ok(result);
  } catch (error) {
    return handleError(error, "Failed to list materials");
  }
}
