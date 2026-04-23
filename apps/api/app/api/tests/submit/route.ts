import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { invalidateDashboardCache } from "@/src/modules/analytics/service";
import { submitTestSession } from "@/src/modules/tests/service";

const schema = z.object({
  sessionId: z.string().uuid(),
  elapsedSeconds: z.number().int().nonnegative(),
  answers: z.record(z.string(), z.number().int().nullable())
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const body = schema.parse(await request.json());

    const result = await submitTestSession({
      sessionId: body.sessionId,
      userId: session.sub,
      elapsedSeconds: body.elapsedSeconds,
      answers: body.answers
    });

    await invalidateDashboardCache(session.sub, result.examId);
    return ok(result);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to submit test", 400);
  }
}
