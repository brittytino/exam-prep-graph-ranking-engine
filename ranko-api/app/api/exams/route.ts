import { NextRequest } from "next/server";
import { listExams } from "@/src/modules/academic/service";
import { handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const exams = await listExams();
    return ok({ exams });
  } catch (error) {
    return handleError(error, "Failed to list exams");
  }
}
