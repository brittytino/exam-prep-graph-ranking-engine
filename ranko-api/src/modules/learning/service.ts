import { db } from "@/src/common/db";
import { getSignedMediaUrl } from "@/src/common/cloudinary";

export async function listMaterials(topicId?: string, examId?: string) {
  if (topicId) {
    return db`
      SELECT * FROM materials 
      WHERE topic_id = ${topicId} AND status = 'published'
      ORDER BY created_at DESC
    `;
  }

  if (examId) {
    return db`
      SELECT m.* 
      FROM materials m
      JOIN topics t ON t.id = m.topic_id
      JOIN subjects s ON s.id = t.subject_id
      WHERE s.exam_id = ${examId} AND m.status = 'published'
      ORDER BY m.created_at DESC
    `;
  }

  return db`SELECT * FROM materials WHERE status = 'published' ORDER BY created_at DESC`;
}

export async function getMaterialAccess(userId: string, materialId: string) {
  // 1. Check if material is free
  const [material] = await db`SELECT * FROM materials WHERE id = ${materialId}`;
  if (!material) return { allowed: false, error: "Material not found" };
  
  if (!material.is_premium) return { allowed: true, material };

  // 2. Check if user has purchased it
  const [purchase] = await db`
    SELECT id FROM purchases 
    WHERE user_id = ${userId} AND item_type = 'material' AND item_id = ${materialId} AND status = 'paid'
    LIMIT 1
  `;
  if (purchase) return { allowed: true, material };

  // 3. Check if user has an active subscription for the exam
  const [subscription] = await db`
    SELECT s.id 
    FROM subscriptions s
    JOIN topics t ON t.id = ${material.topic_id}
    JOIN subjects sub ON sub.id = t.subject_id
    WHERE s.user_id = ${userId} 
      AND s.status = 'active' 
      AND s.expires_at > NOW()
      AND (s.plan_id IN (SELECT id FROM pricing_plans WHERE exam_id = sub.exam_id))
    LIMIT 1
  `;
  
  if (subscription) return { allowed: true, material };

  return { allowed: false, error: "Access denied. Purchase required." };
}

export async function generateMaterialSignedUrl(userId: string, materialId: string) {
  const access = await getMaterialAccess(userId, materialId);
  if (!access.allowed || !access.material) throw new Error(access.error || "Access denied");

  const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour
  const signedUrl = getSignedMediaUrl(access.material.cloudinary_public_id, expiresAt);

  // Log access
  await db`
    INSERT INTO material_access_logs (user_id, material_id, signed_url_expires_at, watermark_text)
    VALUES (${userId}, ${materialId}, ${new Date(expiresAt * 1000).toISOString()}, ${userId})
  `;

  return signedUrl;
}

export async function getTopicLearningBundle(input: {
  userId: string;
  topicId: string;
  language: "ta" | "en";
  page: number;
  pageSize: number;
}) {
  const materials = await listMaterials(input.topicId);
  return {
    topicId: input.topicId,
    materials,
    questions: [] // Mock or fetch questions if needed
  };
}
