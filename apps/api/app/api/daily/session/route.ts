import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { generateDailySession } from "@/src/modules/daily-engine/service";

const schema = z.object({
  examId: z.string().uuid(),
  language: z.enum(["ta", "en"]).default("ta")
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const body = schema.parse(await request.json());

    const daily = await generateDailySession({
      userId: session.sub,
      examId: body.examId,
      language: body.language
    });

    return ok(daily);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to generate daily session", 400);
  }
}
