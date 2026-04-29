import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { queueSearchReindex } from "@/src/modules/queue/service";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const materials = await db`
      SELECT m.*, e.code as exam_code, s.name_en as subject_name, t.name_en as topic_name
      FROM materials m
      LEFT JOIN exams e ON e.id = m.exam_id
      LEFT JOIN subjects s ON s.id = m.subject_id
      LEFT JOIN topics t ON t.id = m.topic_id
      ORDER BY m.created_at DESC
      LIMIT 100
    `;
    return ok(materials);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("List Materials Error:", error);
    return fail("Failed to fetch materials", 500);
  }
}

const createSchema = z.object({
  examId: z.string().uuid(),
  subjectId: z.string().uuid(),
  topicId: z.string().uuid(),
  titleTa: z.string().min(1),
  titleEn: z.string().optional(),
  summaryTa: z.string().optional(),
  summaryEn: z.string().optional(),
  kind: z.enum(["pdf", "note", "video", "concept"]),
  languageMode: z.enum(["ta", "en", "bilingual"]).default("ta"),
  cloudinaryPublicId: z.string().optional(),
  cloudinaryUrl: z.string().optional(),
  pricePaise: z.number().int().min(0).default(0),
  isPremium: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const { examId, subjectId, topicId, titleTa, titleEn, summaryTa, summaryEn, kind, languageMode, cloudinaryPublicId, cloudinaryUrl, pricePaise, isPremium } = createSchema.parse(body);

    const [material] = await db`
      INSERT INTO materials (
        exam_id, subject_id, topic_id, title_ta, title_en,
        summary_ta, summary_en, kind, language_mode,
        cloudinary_public_id, cloudinary_url,
        price_paise, is_premium, status
      ) VALUES (
        ${examId}, ${subjectId}, ${topicId}, ${titleTa}, ${titleEn || null},
        ${summaryTa || null}, ${summaryEn || null}, ${kind}, ${languageMode},
        ${cloudinaryPublicId || null}, ${cloudinaryUrl || null},
        ${pricePaise}, ${isPremium}, 'published'
      ) RETURNING *
    `;

    await queueSearchReindex("material", material.id);
    return ok(material);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Create Material Error:", error);
    return fail("Failed to create material", 500);
  }
}
