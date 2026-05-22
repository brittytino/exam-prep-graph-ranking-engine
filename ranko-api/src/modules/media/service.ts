import { getSignedMediaUrl } from "@/src/common/cloudinary";
import { db } from "@/src/common/db";
import { buildWatermarkText } from "@/src/modules/integrity/service";

interface MinimalMaterialRow {
  id: string;
  is_premium: boolean;
}

interface MediaMaterialRow {
  id: string;
  title_ta: string;
  creator_id: string;
  cloudinary_public_id: string;
  is_premium: boolean;
  status: string;
}

interface MediaUserRow {
  full_name: string | null;
  email: string;
}

async function hasMaterialAccess(userId: string, materialId: string) {
  const [material] = await (db`
    SELECT id, is_premium FROM materials WHERE id = ${materialId} LIMIT 1
  ` as Promise<MinimalMaterialRow[]>);
  if (!material) return false;
  if (!material.is_premium) return true;

  const [purchaseRows] = await Promise.all([
    db`
      SELECT id FROM purchases
      WHERE user_id = ${userId}
      AND item_type = 'material'
      AND item_id = ${materialId}
      AND status = 'paid'
      LIMIT 1
    `,
  ]);

  if (purchaseRows.length > 0) return true;

  const [subscriptionRows] = await Promise.all([
    db`
      SELECT id FROM subscriptions
      WHERE user_id = ${userId}
      AND status = 'active'
      AND expires_at > NOW()
      LIMIT 1
    `,
  ]);

  return subscriptionRows.length > 0;
}

export async function getMaterialAccessLink(input: { userId: string; materialId: string }) {
  const materialRows = await (db`
    SELECT id, title_ta, creator_id, cloudinary_public_id, is_premium, status
    FROM materials
    WHERE id = ${input.materialId}
    LIMIT 1
  ` as Promise<MediaMaterialRow[]>);
  const material = materialRows[0];

  if (!material || material.status !== "published") {
    throw new Error("Material not available");
  }

  if (material.is_premium) {
    const allowed = await hasMaterialAccess(input.userId, input.materialId);
    if (!allowed) {
      throw new Error("Payment required");
    }
  }

  const userRows = await (db`
    SELECT full_name, email FROM users WHERE id = ${input.userId} LIMIT 1
  ` as Promise<MediaUserRow[]>);
  const user = userRows[0];

  const expiresAtSeconds = Math.floor(Date.now() / 1000) + 10 * 60;
  const signedUrl = getSignedMediaUrl(material.cloudinary_public_id, expiresAtSeconds);

  const watermarkText = buildWatermarkText({
    ...(user?.full_name ? { userName: user.full_name } : {}),
    email: user?.email ?? "unknown@ranko.app",
    materialId: material.id
  });

  await db`
    INSERT INTO material_access_logs (user_id, material_id, signed_url_expires_at, watermark_text)
    VALUES (${input.userId}, ${input.materialId}, ${new Date(expiresAtSeconds * 1000).toISOString()}, ${watermarkText})
  `;

  return {
    signedUrl,
    watermarkText,
    expiresAt: new Date(expiresAtSeconds * 1000).toISOString()
  };
}

