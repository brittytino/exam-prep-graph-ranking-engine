import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { submitTest } from "@/src/modules/tests/service";
import { z } from "zod";

const schema = z.object({
  sessionId: z.string().uuid(),
  answers: z.array(z.object({
    questionId: z.string().uuid(),
    selectedIndex: z.number().nullable(),
  })),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { sessionId, answers } = schema.parse(body);

    const attemptId = await submitTest(session.sub, sessionId, answers);

    return NextResponse.json({ success: true, attemptId });
  } catch (error: any) {
    console.error("Test Submission Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
