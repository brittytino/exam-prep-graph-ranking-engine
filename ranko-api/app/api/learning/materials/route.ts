import { NextRequest } from "next/server";
import { listMaterials } from "@/src/modules/learning/service";
import { ok, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const topicId = request.nextUrl.searchParams.get('topicId') || undefined;
    const examId = request.nextUrl.searchParams.get('examId') || undefined;

    const result = await listMaterials({ topicId, examId });
    
    return ok(result);
  } catch (error) {
    return handleError(error, "Failed to list materials");
  }
}
