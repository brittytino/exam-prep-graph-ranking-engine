import { db } from "@/src/common/db";
import { getSignedMediaUrl } from "@/src/common/cloudinary";

export interface LearningMaterialRow {
  id: string;
  topic_id: string;
  creator_id: string;
  title_ta: string;
  title_en: string | null;
  summary_ta?: string | null;
  summary_en?: string | null;
  kind: string;
  language_mode: string;
  cloudinary_public_id: string;
  price_paise: number;
  is_premium: boolean;
  status: string;
  created_at: Date;
  updated_at: Date;
  exam_name?: string | null;
  topic_name?: string | null;
}

export interface LearningCountRow {
  total: string | number;
}

export interface LearningUserEmailRow {
  email: string;
}

export async function listMaterials(options?: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number }) {
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions = ["m.status = 'published'"];
  const params: unknown[] = [];

  if (options?.topicId) {
    conditions.push(`m.topic_id = $${params.length + 1}`);
    params.push(options.topicId);
  }

  if (options?.examId) {
    conditions.push(`s.exam_id = $${params.length + 1}`);
    params.push(options.examId);
  }

  if (options?.kind) {
    conditions.push(`m.kind = $${params.length + 1}`);
    params.push(options.kind);
  }

  const whereClause = conditions.join(" AND ");

  const materials = await db`
    SELECT m.*, e.name_en as exam_name, t.name_en as topic_name
    FROM materials m
    LEFT JOIN topics t ON t.id = m.topic_id
    LEFT JOIN subjects s ON s.id = t.subject_id
    LEFT JOIN exams e ON e.id = s.exam_id
    WHERE ${db.unsafe(whereClause)}
    ORDER BY m.created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const [countRow] = await (db`
    SELECT COUNT(*) as total
    FROM materials m
    LEFT JOIN topics t ON t.id = m.topic_id
    LEFT JOIN subjects s ON s.id = t.subject_id
    WHERE ${db.unsafe(whereClause)}
  ` as Promise<LearningCountRow[]>);

  const totalCount = Number(countRow?.total ?? 0);

  return {
    materials: materials as unknown as LearningMaterialRow[],
    pagination: { page, limit, total: totalCount, pages: Math.ceil(totalCount / limit) }
  };
}

export async function getMaterialAccess(userId: string, materialId: string): Promise<{ allowed: boolean; material?: LearningMaterialRow; error?: string }> {
  const [material] = await (db`SELECT * FROM materials WHERE id = ${materialId}` as Promise<LearningMaterialRow[]>);
  if (!material) return { allowed: false, error: "Material not found" };

  if (!material.is_premium) return { allowed: true, material };

  if (material.creator_id === userId) return { allowed: true, material };

  const [purchase] = await db`
    SELECT id FROM purchases
    WHERE user_id = ${userId} AND item_type = 'material' AND item_id = ${materialId} AND status = 'paid'
    LIMIT 1
  `;
  if (purchase) return { allowed: true, material };

  const [subscription] = await db`
    SELECT s.id
    FROM subscriptions s
    WHERE s.user_id = ${userId}
      AND s.status = 'active'
      AND s.expires_at > NOW()
    LIMIT 1
  `;

  if (subscription) return { allowed: true, material };

  return { allowed: false, error: "Access denied. Purchase required." };
}

export async function generateMaterialSignedUrl(userId: string, materialId: string) {
  const access = await getMaterialAccess(userId, materialId);
  if (!access.allowed || !access.material) throw new Error(access.error || "Access denied");

  const [userRow] = await (db`SELECT email FROM users WHERE id = ${userId} LIMIT 1` as Promise<LearningUserEmailRow[]>);
  const watermarkText = userRow?.email || userId;

  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const signedUrl = getSignedMediaUrl(access.material.cloudinary_public_id, expiresAt, watermarkText);

  await db`
    INSERT INTO material_access_logs (user_id, material_id, signed_url_expires_at, watermark_text)
    VALUES (${userId}, ${materialId}, ${new Date(expiresAt * 1000).toISOString()}, ${watermarkText})
  `;

  return { signedUrl, expiresAt: new Date(expiresAt * 1000).toISOString() };
}

export async function getTopicLearningBundle(input: {
  userId: string;
  topicId: string;
  language: "ta" | "en";
  page: number;
  pageSize: number;
}) {
  const result = await listMaterials({ topicId: input.topicId, page: input.page, limit: input.pageSize });
  return {
    topicId: input.topicId,
    ...result,
  };
}

export async function toggleMaterialBookmark(userId: string, materialId: string) {
  const [existing] = await db`
    SELECT id FROM "MaterialBookmark" 
    WHERE user_id = ${userId} AND material_id = ${materialId} 
    LIMIT 1
  `;

  if (existing) {
    await db`DELETE FROM "MaterialBookmark" WHERE id = ${existing['id']}`;
    return { bookmarked: false };
  } else {
    await db`
      INSERT INTO "MaterialBookmark" (user_id, material_id)
      VALUES (${userId}, ${materialId})
    `;
    return { bookmarked: true };
  }
}

export async function updateMaterialProgress(userId: string, materialId: string, lastPageRead: number, totalPages?: number, completed: boolean = false) {
  await db`
    INSERT INTO material_reading_progress (user_id, material_id, last_page_read, total_pages, completed, updated_at)
    VALUES (${userId}, ${materialId}, ${lastPageRead}, ${totalPages || null}, ${completed}, NOW())
    ON CONFLICT (user_id, material_id)
    DO UPDATE SET 
      last_page_read = ${lastPageRead},
      total_pages = COALESCE(${totalPages || null}, EXCLUDED.total_pages),
      completed = ${completed},
      updated_at = NOW()
  `;
  return { success: true };
}

export async function getMaterialInteractions(userId: string, materialId: string) {
  const [bookmark] = await db`
    SELECT id FROM "MaterialBookmark" 
    WHERE user_id = ${userId} AND material_id = ${materialId} 
    LIMIT 1
  `;
  const [progress] = await db`
    SELECT last_page_read, total_pages, completed 
    FROM material_reading_progress 
    WHERE user_id = ${userId} AND material_id = ${materialId} 
    LIMIT 1
  `;
  
  return {
    isBookmarked: !!bookmark,
    progress: progress ? {
      lastPageRead: Number(progress['last_page_read']),
      totalPages: progress['total_pages'] ? Number(progress['total_pages']) : null,
      completed: progress['completed'],
    } : null
  };
}

