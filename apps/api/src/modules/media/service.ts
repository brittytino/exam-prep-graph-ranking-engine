import { getSignedMediaUrl } from "@/src/common/cloudinary";
import { supabaseAdmin } from "@/src/common/supabase-admin";
import { buildWatermarkText } from "@/src/modules/integrity/service";

async function hasMaterialAccess(userId: string, materialId: string) {
  const [{ data: purchase }, { data: subscription }] = await Promise.all([
    supabaseAdmin
      .from("purchases")
      .select("id")
      .eq("user_id", userId)
      .eq("item_type", "material")
      .eq("item_id", materialId)
      .eq("status", "paid")
      .maybeSingle(),
    supabaseAdmin
      .from("subscriptions")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle()
  ]);

  return Boolean(purchase || subscription);
}

export async function getMaterialAccessLink(input: { userId: string; materialId: string }) {
  const { data: material, error } = await supabaseAdmin
    .from("materials")
    .select("id,title_ta,creator_id,cloudinary_public_id,is_premium,status")
    .eq("id", input.materialId)
    .single();

  if (error || !material || material.status !== "published") {
    throw error ?? new Error("Material not available");
  }

  if (material.is_premium) {
    const allowed = await hasMaterialAccess(input.userId, input.materialId);
    if (!allowed) {
      throw new Error("Payment required");
    }
  }

  const { data: user } = await supabaseAdmin
    .from("users")
    .select("full_name,email")
    .eq("id", input.userId)
    .single();

  const expiresAtSeconds = Math.floor(Date.now() / 1000) + 10 * 60;
  const signedUrl = getSignedMediaUrl(material.cloudinary_public_id, expiresAtSeconds);

  const watermarkText = buildWatermarkText({
    userName: user?.full_name,
    email: user?.email ?? "unknown@ranko.app",
    materialId: material.id
  });

  await supabaseAdmin.from("material_access_logs").insert({
    user_id: input.userId,
    material_id: input.materialId,
    signed_url_expires_at: new Date(expiresAtSeconds * 1000).toISOString(),
    watermark_text: watermarkText
  });

  return {
    signedUrl,
    watermarkText,
    expiresAt: new Date(expiresAtSeconds * 1000).toISOString()
  };
}
