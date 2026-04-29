import { supabaseAdmin } from "@/src/common/supabase-admin";

export type IntegrityViolationType =
  | "screenshot"
  | "screen_recording"
  | "backgrounded"
  | "rooted_device"
  | "unknown";

export async function logIntegrityViolation(input: {
  userId: string;
  materialId?: string;
  type: IntegrityViolationType;
  metadata?: Record<string, unknown>;
}) {
  const { data, error } = await supabaseAdmin
    .from("integrity_violations")
    .insert({
      user_id: input.userId,
      material_id: input.materialId ?? null,
      violation_type: input.type,
      metadata_json: input.metadata ?? {}
    })
    .select("id,violation_type,created_at")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export function buildWatermarkText(input: {
  userName?: string | null;
  email: string;
  materialId: string;
}) {
  const ts = new Date().toISOString();
  const namePart = input.userName ? `${input.userName} | ` : "";
  return `${namePart}${input.email} | ${input.materialId} | ${ts}`;
}
