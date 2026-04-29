import { NextRequest } from "next/server";
import { searchContent } from "@/src/modules/search/service";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get("q") || "";
    const language = (searchParams.get("language") as "ta" | "en" | "bilingual") || "bilingual";
    const examId = searchParams.get("examId") || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    if (!query.trim()) {
      return ok({ items: [], pagination: { page, pageSize, total: 0, pages: 0 } });
    }

    try {
      const result = await searchContent({ query, language, examId, page, pageSize });
      return ok({
        items: result.items,
        pagination: {
          page: result.page,
          pageSize: result.pageSize,
          total: result.total,
          pages: Math.ceil(result.total / result.pageSize),
        },
        source: "elasticsearch",
      });
    } catch (esError) {
      console.log("Elasticsearch unavailable, falling back to PostgreSQL:", esError instanceof Error ? esError.message : "unknown");

      const offset = (page - 1) * pageSize;
      const materials = await db`
        SELECT m.id, m.title_ta, m.title_en, m.kind, m.language_mode, m.is_premium, m.price_paise,
               e.name_en as exam_name, t.name_en as topic_name
        FROM materials m
        LEFT JOIN exams e ON e.id = m.exam_id
        LEFT JOIN topics t ON t.id = m.topic_id
        WHERE m.status = 'published'
          AND (m.title_ta ILIKE ${"%" + query + "%"} OR m.title_en ILIKE ${"%" + query + "%"})
          ${examId ? db`AND e.id = ${examId}` : db``}
        ORDER BY m.created_at DESC
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      const [countRow] = await db`
        SELECT COUNT(*) as total FROM materials m
        WHERE m.status = 'published'
          AND (m.title_ta ILIKE ${"%" + query + "%"} OR m.title_en ILIKE ${"%" + query + "%"})
          ${examId ? db`AND m.exam_id = ${examId}` : db``}
      `;

      return ok({
        items: materials,
        pagination: { page, pageSize, total: Number(countRow.total), pages: Math.ceil(Number(countRow.total) / pageSize) },
        source: "postgresql",
      });
    }
  } catch (error) {
    console.error("Search Error:", error);
    return fail("Failed to search", 500);
  }
}
