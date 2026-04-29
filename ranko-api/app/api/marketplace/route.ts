import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    const materials = await db`
      SELECT m.*, e.name_en as exam_name, t.name_en as topic_name
      FROM materials m
      LEFT JOIN exams e ON e.id = m.exam_id
      LEFT JOIN topics t ON t.id = m.topic_id
      WHERE m.status = 'published'
      ORDER BY m.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [countRow] = await db`
      SELECT COUNT(*) as total FROM materials WHERE status = 'published'
    `;

    return ok({
      materials,
      pagination: { page, limit, total: Number(countRow.total), pages: Math.ceil(Number(countRow.total) / limit) }
    });
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Marketplace Error:", error);
    return fail("Failed to fetch marketplace", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;

    const body = await request.json();
    const { titleTa, titleEn, kind, pricePaise } = z.object({
      titleTa: z.string().min(1),
      titleEn: z.string().optional(),
      kind: z.enum(["pdf", "note", "video", "concept"]),
      pricePaise: z.number().int().min(0),
    }).parse(body);

    const [creator] = await db`
      SELECT * FROM creators WHERE user_id = ${session.sub} AND status = 'verified' LIMIT 1
    `;
    if (!creator) return fail("You must be a verified creator", 403);

    const [submission] = await db`
      INSERT INTO creator_submissions (user_id, material_title_ta, material_title_en, kind, price_paise, status)
      VALUES (${session.sub}, ${titleTa}, ${titleEn || null}, ${kind}, ${pricePaise}, 'review')
      RETURNING *
    `;

    return ok(submission);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Marketplace Submit Error:", error);
    return fail("Failed to submit material", 500);
  }
}
