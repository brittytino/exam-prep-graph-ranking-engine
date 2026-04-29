import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { getTopicLearningBundle } from "@/src/modules/learning/service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ topicId: string }> }
) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const params = await context.params;

    const language = (request.nextUrl.searchParams.get("language") ?? "ta") as "ta" | "en";
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "20");

    const bundle = await getTopicLearningBundle({
      userId: session.sub,
      topicId: params.topicId,
      language,
      page,
      pageSize
    });

    return ok(bundle);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch learning bundle", 400);
  }
}
