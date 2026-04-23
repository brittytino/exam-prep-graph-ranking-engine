import { env } from "@/src/config/env";
import { publishQueueEvent } from "@/src/common/rabbitmq";
import { supabaseAdmin } from "@/src/common/supabase-admin";

async function assertVerifiedCreator(userId: string) {
  const { data: creator } = await supabaseAdmin
    .from("creators")
    .select("id,status")
    .eq("user_id", userId)
    .maybeSingle();

  if (!creator || creator.status !== "verified") {
    throw new Error("Creator is not verified");
  }

  return creator;
}

export async function submitCreatorMaterial(input: {
  userId: string;
  topicId: string;
  titleTa: string;
  titleEn?: string;
  kind: "pdf" | "note" | "video" | "concept";
  cloudinaryPublicId: string;
  languageMode: "ta" | "en" | "bilingual";
  pricePaise: number;
  isPremium: boolean;
  metadataJson?: Record<string, unknown>;
}) {
  const creator = await assertVerifiedCreator(input.userId);

  const { data, error } = await supabaseAdmin
    .from("creator_submissions")
    .insert({
      creator_id: creator.id,
      topic_id: input.topicId,
      title_ta: input.titleTa,
      title_en: input.titleEn ?? null,
      kind: input.kind,
      cloudinary_public_id: input.cloudinaryPublicId,
      language_mode: input.languageMode,
      price_paise: input.pricePaise,
      is_premium: input.isPremium,
      metadata_json: input.metadataJson ?? {},
      status: "review"
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  await publishQueueEvent("creator.submission.created", {
    submissionId: data.id,
    creatorId: creator.id,
    topicId: input.topicId
  });

  return data;
}

export async function listCreatorSubmissions(userId: string) {
  const creator = await assertVerifiedCreator(userId);

  const { data, error } = await supabaseAdmin
    .from("creator_submissions")
    .select("id,title_ta,title_en,status,review_notes,created_at")
    .eq("creator_id", creator.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function listPendingCreatorSubmissions() {
  const { data, error } = await supabaseAdmin
    .from("creator_submissions")
    .select("id,creator_id,title_ta,title_en,topic_id,kind,price_paise,is_premium,created_at")
    .eq("status", "review")
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function approveCreatorSubmission(input: {
  adminUserId: string;
  submissionId: string;
  reviewNotes?: string;
}) {
  const { data: submission, error: submissionError } = await supabaseAdmin
    .from("creator_submissions")
    .select("id,creator_id,topic_id,title_ta,title_en,kind,cloudinary_public_id,language_mode,price_paise,is_premium")
    .eq("id", input.submissionId)
    .eq("status", "review")
    .single();

  if (submissionError || !submission) {
    throw submissionError ?? new Error("Submission not found");
  }

  const { data: creator } = await supabaseAdmin
    .from("creators")
    .select("user_id")
    .eq("id", submission.creator_id)
    .single();

  const { data: material, error: materialError } = await supabaseAdmin
    .from("materials")
    .insert({
      topic_id: submission.topic_id,
      creator_id: creator?.user_id ?? null,
      title_ta: submission.title_ta,
      title_en: submission.title_en,
      kind: submission.kind,
      cloudinary_public_id: submission.cloudinary_public_id,
      language_mode: submission.language_mode,
      price_paise: submission.price_paise,
      is_premium: submission.is_premium,
      status: "published",
      published_at: new Date().toISOString()
    })
    .select("id,topic_id,title_ta,title_en")
    .single();

  if (materialError || !material) {
    throw materialError ?? new Error("Failed to publish material");
  }

  await supabaseAdmin
    .from("creator_submissions")
    .update({
      status: "published",
      reviewed_by: input.adminUserId,
      review_notes: input.reviewNotes ?? null,
      reviewed_at: new Date().toISOString(),
      published_material_id: material.id
    })
    .eq("id", submission.id);

  await publishQueueEvent("search.index.material", {
    materialId: material.id,
    topicId: material.topic_id
  });

  return material;
}

export async function creditCreatorEarning(input: {
  purchaseId: string;
  materialId: string;
  grossAmountPaise: number;
}) {
  const { data: material } = await supabaseAdmin
    .from("materials")
    .select("id,creator_id")
    .eq("id", input.materialId)
    .maybeSingle();

  if (!material?.creator_id) {
    return null;
  }

  const creatorAmount = Math.floor((input.grossAmountPaise * env.CREATOR_REVENUE_SPLIT_BPS) / 10000);
  const platformAmount = input.grossAmountPaise - creatorAmount;

  const { data, error } = await supabaseAdmin
    .from("creator_earnings")
    .insert({
      creator_user_id: material.creator_id,
      purchase_id: input.purchaseId,
      material_id: input.materialId,
      gross_amount_paise: input.grossAmountPaise,
      creator_amount_paise: creatorAmount,
      platform_amount_paise: platformAmount,
      status: "credited"
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function requestCreatorWithdrawal(userId: string, amountPaise: number) {
  const [creditedRes, paidRes] = await Promise.all([
    supabaseAdmin
      .from("creator_earnings")
      .select("creator_amount_paise")
      .eq("creator_user_id", userId)
      .eq("status", "credited"),
    supabaseAdmin
      .from("creator_withdrawals")
      .select("amount_paise")
      .eq("creator_user_id", userId)
      .in("status", ["approved", "processing", "paid"])
  ]);

  const credited = (creditedRes.data ?? []).reduce((sum, row) => sum + Number(row.creator_amount_paise), 0);
  const blocked = (paidRes.data ?? []).reduce((sum, row) => sum + Number(row.amount_paise), 0);
  const available = credited - blocked;

  if (amountPaise > available) {
    throw new Error("Insufficient withdrawable balance");
  }

  const { data, error } = await supabaseAdmin
    .from("creator_withdrawals")
    .insert({
      creator_user_id: userId,
      amount_paise: amountPaise,
      status: "requested"
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  await publishQueueEvent("creator.withdrawal.requested", {
    withdrawalId: data.id,
    creatorUserId: userId,
    amountPaise
  });

  return data;
}

export async function listCreatorsForAdmin() {
  const { data, error } = await supabaseAdmin
    .from("creators")
    .select("id,user_id,status,bio,verified_at,users(email,full_name)")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function updateCreatorStatusForAdmin(input: {
  creatorId: string;
  status: "verified" | "rejected" | "suspended";
  adminUserId: string;
}) {
  const updatePayload: Record<string, unknown> = {
    status: input.status
  };

  if (input.status === "verified") {
    updatePayload.verified_at = new Date().toISOString();
    updatePayload.verified_by = input.adminUserId;

    const { data: creator } = await supabaseAdmin
      .from("creators")
      .select("user_id")
      .eq("id", input.creatorId)
      .single();

    if (creator) {
      await supabaseAdmin.from("users").update({ role: "creator" }).eq("id", creator.user_id);
    }
  }

  const { data, error } = await supabaseAdmin
    .from("creators")
    .update(updatePayload)
    .eq("id", input.creatorId)
    .select("id,user_id,status,verified_at")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
