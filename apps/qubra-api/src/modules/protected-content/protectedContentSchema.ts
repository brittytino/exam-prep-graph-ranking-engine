import { z } from "zod";

// ─── Viewer Session ───────────────────────────────────────────────────────────

export const CreateViewerSessionDto = z.object({
  materialId: z.string().uuid(),
  deviceFingerprint: z.string().max(256).optional(),
  userAgent: z.string().max(512).optional(),
});
export type CreateViewerSessionDto = z.infer<typeof CreateViewerSessionDto>;

export const ViewerSessionResponseDto = z.object({
  sessionToken: z.string(),
  expiresAt: z.string(),
  watermarkPayload: z.object({
    userId: z.string(),
    emailHash: z.string(),
    phoneFragment: z.string(),
    ipRegion: z.string(),
    sessionId: z.string(),
    timestamp: z.number(),
    nonce: z.string(),
  }),
  policy: z.object({
    watermarkEnabled: z.boolean(),
    moireEnabled: z.boolean(),
    screenshotBlocking: z.boolean(),
    appOnlyAccess: z.boolean(),
    securityLevel: z.number(),
  }),
});
export type ViewerSessionResponseDto = z.infer<typeof ViewerSessionResponseDto>;

// ─── Content Chunk Request ────────────────────────────────────────────────────

export const ContentChunkRequestDto = z.object({
  token: z.string(),
  page: z.coerce.number().int().min(1).max(9999),
});
export type ContentChunkRequestDto = z.infer<typeof ContentChunkRequestDto>;

// ─── Session Heartbeat ────────────────────────────────────────────────────────

export const RefreshSessionDto = z.object({
  sessionToken: z.string(),
  deviceFingerprint: z.string().max(256).optional(),
});
export type RefreshSessionDto = z.infer<typeof RefreshSessionDto>;

// ─── Piracy Event ─────────────────────────────────────────────────────────────

export const PiracyEventTypes = [
  "screenshot_attempt",
  "recording_detected",
  "devtools_open",
  "tamper_detected",
  "iframe_embed",
  "automation_detected",
  "url_share_attempt",
  "concurrent_limit_exceeded",
  "session_replay_attempt",
] as const;

export const PiracySeverities = ["low", "medium", "high", "critical"] as const;

export const PiracyEventDto = z.object({
  sessionToken: z.string(),
  eventType: z.enum(PiracyEventTypes),
  severity: z.enum(PiracySeverities).default("low"),
  metadata: z.record(z.string(), z.unknown()).default({}),
});
export type PiracyEventDto = z.infer<typeof PiracyEventDto>;

// ─── Forensic Watermark Payload ───────────────────────────────────────────────

export interface ForensicWatermarkPayload {
  userId: string;
  emailHash: string;
  phoneFragment: string;
  ipRegion: string;
  sessionId: string;
  timestamp: number;
  nonce: string;
}

// ─── Admin API ────────────────────────────────────────────────────────────────

export const AntiPiracyQueryDto = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  severity: z.enum(PiracySeverities).optional(),
  eventType: z.enum(PiracyEventTypes).optional(),
  userId: z.string().uuid().optional(),
});
export type AntiPiracyQueryDto = z.infer<typeof AntiPiracyQueryDto>;

export const ForensicResolveDto = z.object({
  partialWatermark: z.string().min(4),
});
export type ForensicResolveDto = z.infer<typeof ForensicResolveDto>;
