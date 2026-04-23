import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { generateDynamicTest } from "@/src/modules/tests/service";

const schema = z.object({
  examId: z.string().uuid(),
  mode: z.enum(["daily", "practice", "mock"]),
  count: z.number().int().positive().max(200).default(20),
  language: z.enum(["ta", "en"]).default("ta"),
  topicIds: z.array(z.string().uuid()).optional()
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const body = schema.parse(await request.json());

    const generated = await generateDynamicTest({
      userId: session.sub,
      examId: body.examId,
      mode: body.mode,
      count: body.count,
      language: body.language,
      topicIds: body.topicIds
    });

    return ok(generated);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to generate test", 400);
  }
}
