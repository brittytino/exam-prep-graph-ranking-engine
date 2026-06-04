import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { queueSearchReindex } from "@/src/modules/queue/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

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
    return handleError(error, "Unauthorized");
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

interface AdminMaterialRow {
  id: string;
  exam_id: string;
  subject_id: string;
  topic_id: string;
  title_ta: string;
  title_en: string | null;
  summary_ta: string | null;
  summary_en: string | null;
  kind: string;
  language_mode: string;
  cloudinary_public_id: string | null;
  cloudinary_url: string | null;
  price_paise: number;
  is_premium: boolean;
  status: string;
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const { examId, subjectId, topicId, titleTa, titleEn, summaryTa, summaryEn, kind, languageMode, cloudinaryPublicId, cloudinaryUrl, pricePaise, isPremium } = createSchema.parse(body);

    const [material] = await (db`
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
    ` as Promise<AdminMaterialRow[]>);

    if (!material) {
      return fail("Failed to create material");
    }

    await queueSearchReindex("material", material.id);
    return ok(material);
  } catch (error) {
    return handleError(error, "Validation error");
  }
}
