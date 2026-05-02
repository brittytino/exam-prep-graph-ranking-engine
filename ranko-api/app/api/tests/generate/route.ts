import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { generateTestSession } from "@/src/modules/tests/service";
import { z } from "zod";
import { fail, handleError, ok } from "@/src/common/http";

const schema = z.object({
  mode: z.enum(["daily", "practice", "mock"]),
  examId: z.string().uuid(),
  language: z.enum(["ta", "en", "bilingual"]),
  count: z.number().int().min(1).max(200),
  topicIds: z.array(z.string().uuid()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const config = schema.parse(body);

    const testSessionId = await generateTestSession(session.sub, config);

    return ok({ sessionId: testSessionId });
  } catch (error) {
    return handleError(error, "Failed to generate test");
  }
}
