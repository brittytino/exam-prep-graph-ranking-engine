import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { submitTest } from "@/src/modules/tests/service";
import { z } from "zod";
import { fail, ok } from "@/src/common/http";

const schema = z.object({
  sessionId: z.string().uuid(),
  answers: z.array(z.object({
    questionId: z.string().uuid(),
    selectedIndex: z.number().nullable(),
  })),
  elapsedSeconds: z.number().int().min(0).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { sessionId, answers, elapsedSeconds } = schema.parse(body);

    const attemptId = await submitTest(session.sub, sessionId, answers, elapsedSeconds ?? 0);

    return ok({ attemptId });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail("Validation error", 400, error.errors);
    }
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Test Submission Error:", error);
    return fail(error.message || "Failed to submit test", 400);
  }
}
