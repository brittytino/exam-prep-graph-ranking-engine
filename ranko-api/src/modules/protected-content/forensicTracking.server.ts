import {
  resolveWatermarkForensics,
  getPiracyEvents,
  getHighRiskUsers,
  createForensicAuditEntry,
} from "./protectedContentRepository.server";
import { decryptWatermarkPayload, matchWatermarkFragment } from "./watermarkEngine.server";
import type { ForensicWatermarkPayload } from "./protectedContentSchema";

/**
 * Write an immutable forensic audit entry.
 * Called on every significant viewer event.
 */
export async function recordForensicEvent(params: {
  sessionId?: string;
  userId?: string;
  materialId?: string;
  action: string;
  watermarkSnapshot: object;
  ipAddress?: string;
}) {
  await createForensicAuditEntry(params);
}

/**
 * Attempt to identify the source user from a partial watermark string.
 * Used by admins when investigating leaked content.
 * 
 * Process:
 * 1. Search forensic_audit_log for matching watermark fragments
 * 2. Try to decrypt any stored encrypted watermarks
 * 3. Return candidate sessions and users
 */
export async function investigateLeakedWatermark(partialWatermark: string) {
  const logs = await resolveWatermarkForensics(partialWatermark);

  const candidates = logs.map((log) => {
    const snapshot = log.watermarkSnapshot as Partial<ForensicWatermarkPayload>;
    return {
      logId: log.id,
      sessionId: log.sessionId,
      userId: log.userId,
      materialId: log.materialId,
      action: log.action,
      timestamp: log.createdAt,
      watermarkFragment: {
        userId: snapshot.userId,
        sessionId: snapshot.sessionId,
        emailHash: snapshot.emailHash,
        ipRegion: snapshot.ipRegion,
        nonce: snapshot.nonce,
      },
      ipAddress: log.ipAddress,
      matchScore: computeMatchScore(partialWatermark, snapshot as ForensicWatermarkPayload),
    };
  });

  // Sort by match score descending
  candidates.sort((a, b) => b.matchScore - a.matchScore);

  return {
    query: partialWatermark,
    candidates: candidates.slice(0, 10),
    totalMatches: candidates.length,
  };
}

function computeMatchScore(partial: string, payload: Partial<ForensicWatermarkPayload>): number {
  if (!payload) return 0;
  let score = 0;
  const upper = partial.toUpperCase().trim();

  if (payload.userId?.includes(upper)) score += 30;
  if (payload.emailHash?.includes(upper)) score += 25;
  if (payload.sessionId?.includes(upper)) score += 20;
  if (payload.nonce?.includes(upper)) score += 15;
  if (payload.ipRegion?.includes(upper)) score += 5;

  return score;
}

/**
 * Get the full anti-piracy report for admin dashboard.
 */
export async function getAntiPiracyReport(params: {
  page: number;
  limit: number;
  severity?: string;
  eventType?: string;
  userId?: string;
}) {
  const [events, highRiskUsers] = await Promise.all([
    getPiracyEvents(params),
    getHighRiskUsers(5),
  ]);

  return {
    events: events.events,
    pagination: {
      page: params.page,
      limit: params.limit,
      total: events.total,
      pages: events.pages,
    },
    highRiskUsers,
  };
}
