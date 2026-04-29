import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { generateTestSession } from "@/src/modules/tests/service";
import { z } from "zod";

const schema = z.object({
  mode: z.enum(['daily', 'practice', 'mock']),
  examId: z.string().uuid(),
  language: z.enum(['ta', 'en', 'bilingual']),
  count: z.number().min(1).max(200),
  topicIds: z.array(z.string().uuid()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const config = schema.parse(body);

    const testSessionId = await generateTestSession(session.sub, config);

    return NextResponse.json({ success: true, sessionId: testSessionId });
  } catch (error: any) {
    console.error("Test Generation Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
