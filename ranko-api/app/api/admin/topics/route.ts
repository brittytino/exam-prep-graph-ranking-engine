import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createTopic } from "@/src/modules/academic/service";

const schema = z.object({
  subjectId: z.string().uuid(),
  code: z.string().min(2).max(30),
  nameTa: z.string().min(2),
  nameEn: z.string().min(2),
  sortOrder: z.number().int().optional()
});

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    const topic = await createTopic(body);
    return ok(topic, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create topic", 400);
  }
}
