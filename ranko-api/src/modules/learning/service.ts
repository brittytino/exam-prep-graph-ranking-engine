import { db } from "@/src/common/db";
import { getSignedMediaUrl } from "@/src/common/cloudinary";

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
    LEFT JOIN exams e ON e.id = m.exam_id
    LEFT JOIN topics t ON t.id = m.topic_id
    LEFT JOIN subjects s ON s.id = t.subject_id
    WHERE ${db.unsafe(whereClause)}
    ORDER BY m.created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const [countRow] = await db`
    SELECT COUNT(*) as total
    FROM materials m
    LEFT JOIN topics t ON t.id = m.topic_id
    LEFT JOIN subjects s ON s.id = t.subject_id
    WHERE ${db.unsafe(whereClause)}
  `;

  return {
    materials,
    pagination: { page, limit, total: Number(countRow.total), pages: Math.ceil(Number(countRow.total) / limit) }
  };
}

export async function getMaterialAccess(userId: string, materialId: string) {
  const [material] = await db`SELECT * FROM materials WHERE id = ${materialId}`;
  if (!material) return { allowed: false, error: "Material not found" };

  if (!material.is_premium) return { allowed: true, material };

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

  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const signedUrl = getSignedMediaUrl(access.material.cloudinary_public_id, expiresAt);

  await db`
    INSERT INTO material_access_logs (user_id, material_id, signed_url_expires_at, watermark_text)
    VALUES (${userId}, ${materialId}, ${new Date(expiresAt * 1000).toISOString()}, ${userId})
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
