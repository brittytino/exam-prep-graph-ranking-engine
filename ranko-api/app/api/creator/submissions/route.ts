import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";import { listCreatorSubmissions, submitCreatorMaterial } from "@/src/modules/creator-economy/service";

const schema = z.object({
  topicId: z.string().uuid(),
  titleTa: z.string().min(2),
  titleEn: z.string().optional(),
  kind: z.enum(["pdf", "note", "video", "concept"]),
  cloudinaryPublicId: z.string().min(3),
  languageMode: z.enum(["ta", "en", "bilingual"]),
  pricePaise: z.number().int().nonnegative(),
  isPremium: z.boolean(),
  metadataJson: z.record(z.string(), z.unknown()).optional()
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    const rows = await listCreatorSubmissions(session.sub);
    return ok(rows);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    const body = schema.parse(await request.json());
    const submission = await submitCreatorMaterial({ userId: session.sub, ...body });
    return ok(submission, 201);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}