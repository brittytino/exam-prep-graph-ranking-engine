import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createMaterial } from "@/src/modules/academic/service";

const schema = z.object({
  topicId: z.string().uuid(),
  creatorId: z.string().uuid().nullable().default(null),
  titleTa: z.string().min(2),
  titleEn: z.string().nullable().optional(),
  kind: z.enum(["pdf", "note", "video", "concept"]),
  languageMode: z.enum(["ta", "en", "bilingual"]),
  cloudinaryPublicId: z.string().min(3),
  pricePaise: z.number().int().nonnegative(),
  isPremium: z.boolean(),
  status: z.enum(["draft", "review", "published"]).optional()
});

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    const material = await createMaterial({
      ...body,
      titleEn: body.titleEn ?? null
    });
    return ok(material, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create material", 400);
  }
}
