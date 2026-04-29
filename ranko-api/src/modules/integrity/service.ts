import { db } from "@/src/common/db";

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
  const result = await db`
    INSERT INTO integrity_violations (user_id, material_id, violation_type, metadata_json)
    VALUES (${input.userId}, ${input.materialId ?? null}, ${input.type}, ${JSON.stringify(input.metadata ?? {})})
    RETURNING id, violation_type, created_at
  `;

  return result[0];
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
