import { NextRequest } from "next/server";
import { listAcademicGraph } from "@/src/modules/academic/service";
import { fail, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const examId = request.nextUrl.searchParams.get("examId") ?? undefined;
    const graph = await listAcademicGraph(examId);
    return ok(graph);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch graph", 500);
  }
}
