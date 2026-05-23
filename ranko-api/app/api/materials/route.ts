import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listMaterials } from "@/src/modules/learning/service";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId") || undefined;
    const topicId = searchParams.get("topicId") || undefined;
    const kind = (searchParams.get("kind") as "pdf" | "note" | "video" | "concept" | undefined) || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const opts: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number } = { page, limit };
    if (examId !== undefined) opts.examId = examId;
    if (topicId !== undefined) opts.topicId = topicId;
    if (kind !== undefined) opts.kind = kind;

    const result = await listMaterials(opts);
    
    const data = result.materials.map(m => ({
      id: m.id,
      topicId: m.topic_id,
      creatorId: m.creator_id,
      titleTa: m.title_ta,
      titleEn: m.title_en,
      summaryTa: m.summary_ta,
      summaryEn: m.summary_en,
      kind: m.kind,
      languageMode: m.language_mode,
      cloudinaryPublicId: m.cloudinary_public_id,
      isPremium: m.is_premium,
      pricePaise: m.price_paise,
      previewPages: (m as any).preview_pages || 0,
      totalPages: (m as any).total_pages || null,
      status: m.status,
      topicNameEn: m.topic_name,
      topicNameTa: null,
      examNameEn: m.exam_name,
    }));

    return ok({
      data,
      total: result.pagination.total,
      page: result.pagination.page,
      limit: result.pagination.limit,
      totalPages: result.pagination.pages
    });
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
