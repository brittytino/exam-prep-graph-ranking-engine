import prisma from "@/src/common/prisma";
import { getRedis } from "@/src/common/redis";
import crypto from "crypto";
import type { ForensicWatermarkPayload } from "./protectedContentSchema";

const VIEWER_SESSION_PREFIX = "viewer:session:";
const CONCURRENT_COUNT_PREFIX = "viewer:concurrent:";

// ─── Session Storage ──────────────────────────────────────────────────────────

export async function createViewerSessionRecord(params: {
  userId: string;
  materialId: string;
  sessionToken: string;
  deviceFingerprint?: string;
  ipAddress?: string;
  userAgent?: string;
  watermarkPayload: ForensicWatermarkPayload;
  expiresAt: Date;
}) {
  const session = await prisma.viewerSession.create({
    data: {
      userId: params.userId,
      materialId: params.materialId,
      sessionToken: params.sessionToken,
      ...(params.deviceFingerprint != null ? { deviceFingerprint: params.deviceFingerprint } : {}),
      ...(params.ipAddress != null ? { ipAddress: params.ipAddress } : {}),
      ...(params.userAgent != null ? { userAgent: params.userAgent } : {}),
      watermarkPayload: params.watermarkPayload as object,
      expiresAt: params.expiresAt,
    },
  });

  // Also store in Redis for fast validation (TTL = session duration + 5min buffer)
  const ttlSeconds = Math.ceil((params.expiresAt.getTime() - Date.now()) / 1000) + 300;
  const redis = getRedis();
  await redis.setex(
    `${VIEWER_SESSION_PREFIX}${params.sessionToken}`,
    ttlSeconds,
    JSON.stringify({
      sessionId: session.id,
      userId: params.userId,
      materialId: params.materialId,
      expiresAt: params.expiresAt.toISOString(),
      deviceFingerprint: params.deviceFingerprint,
    })
  );

  // Track concurrent session count
  const concurrentKey = `${CONCURRENT_COUNT_PREFIX}${params.userId}:${params.materialId}`;
  await redis.incr(concurrentKey);
  await redis.expire(concurrentKey, ttlSeconds);

  return session;
}

export async function getViewerSessionFromRedis(sessionToken: string) {
  const redis = getRedis();
  const raw = await redis.get(`${VIEWER_SESSION_PREFIX}${sessionToken}`);
  if (!raw) return null;
  return JSON.parse(raw) as {
    sessionId: string;
    userId: string;
    materialId: string;
    expiresAt: string;
    deviceFingerprint?: string;
  };
}

export async function refreshViewerSessionTtl(sessionToken: string, newExpiresAt: Date) {
  const redis = getRedis();
  const raw = await redis.get(`${VIEWER_SESSION_PREFIX}${sessionToken}`);
  if (!raw) return false;

  const session = JSON.parse(raw) as { sessionId: string; userId: string; materialId: string; expiresAt: string };
  const ttlSeconds = Math.ceil((newExpiresAt.getTime() - Date.now()) / 1000) + 300;

  await redis.setex(
    `${VIEWER_SESSION_PREFIX}${sessionToken}`,
    ttlSeconds,
    JSON.stringify({ ...session, expiresAt: newExpiresAt.toISOString() })
  );

  await prisma.viewerSession.updateMany({
    where: { sessionToken },
    data: { expiresAt: newExpiresAt, lastHeartbeatAt: new Date() },
  });

  return true;
}

export async function terminateViewerSession(sessionToken: string) {
  const redis = getRedis();
  const raw = await redis.get(`${VIEWER_SESSION_PREFIX}${sessionToken}`);
  
  if (raw) {
    const session = JSON.parse(raw) as { userId: string; materialId: string; sessionId: string };
    const concurrentKey = `${CONCURRENT_COUNT_PREFIX}${session.userId}:${session.materialId}`;
    const count = await redis.decr(concurrentKey);
    if (count <= 0) await redis.del(concurrentKey);
  }

  await redis.del(`${VIEWER_SESSION_PREFIX}${sessionToken}`);
  
  await prisma.viewerSession.updateMany({
    where: { sessionToken, status: "active" },
    data: { status: "terminated", terminatedAt: new Date() },
  });
}

export async function getConcurrentSessionCount(userId: string, materialId: string): Promise<number> {
  const redis = getRedis();
  const count = await redis.get(`${CONCURRENT_COUNT_PREFIX}${userId}:${materialId}`);
  return parseInt(count || "0", 10);
}

// ─── Access Validation ────────────────────────────────────────────────────────

export async function checkMaterialAccess(userId: string, materialId: string) {
  const material = await prisma.material.findUnique({
    where: { id: materialId },
    include: { accessPolicy: true },
  });

  if (!material || material.status !== "published") {
    return { allowed: false, error: "Material not found or not published", material: null };
  }

  // Check app-only access restriction
  if (material.accessPolicy?.appOnlyAccess) {
    return { allowed: false, error: "app_only", material, policy: material.accessPolicy };
  }

  if (!material.isPremium) {
    return { allowed: true, material, policy: material.accessPolicy };
  }

  // Creator always has access to their own content
  if (material.creatorId === userId) {
    return { allowed: true, material, policy: material.accessPolicy };
  }

  // Check purchase
  const purchase = await prisma.purchase.findFirst({
    where: { userId, itemType: "material", itemId: materialId, status: "paid" },
  });
  if (purchase) return { allowed: true, material, policy: material.accessPolicy };

  // Check subscription
  const subscription = await prisma.subscription.findFirst({
    where: { userId, status: "active", expiresAt: { gt: new Date() } },
  });
  if (subscription) return { allowed: true, material, policy: material.accessPolicy };

  return { allowed: false, error: "subscription_required", material, policy: material.accessPolicy };
}

export async function getUserForWatermark(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, phone: true },
  });
}

// ─── Piracy Event Logging ─────────────────────────────────────────────────────

export async function recordPiracyEvent(params: {
  sessionId: string;
  userId: string;
  materialId: string;
  eventType: string;
  severity: string;
  metadata: Record<string, unknown>;
  ipAddress?: string;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (prisma.contentPiracyEvent.create as any)({
    data: {
      sessionId: params.sessionId,
      userId: params.userId,
      materialId: params.materialId,
      eventType: params.eventType,
      severity: params.severity ?? 'low',
      metadata: params.metadata,
      ...(params.ipAddress != null ? { ipAddress: params.ipAddress } : {}),
    },
  });

  // Increment risk score on session
  await prisma.viewerSession.update({
    where: { id: params.sessionId },
    data: { piracyRiskScore: { increment: getSeverityScore(params.severity) } },
  });
}

function getSeverityScore(severity: string): number {
  switch (severity) {
    case "critical": return 50;
    case "high": return 20;
    case "medium": return 10;
    default: return 3;
  }
}

// ─── Forensic Audit ───────────────────────────────────────────────────────────

export async function createForensicAuditEntry(params: {
  sessionId?: string;
  userId?: string;
  materialId?: string;
  action: string;
  watermarkSnapshot: object;
  ipAddress?: string;
}) {
  await prisma.forensicAuditLog.create({
    data: {
      action: params.action,
      watermarkSnapshot: params.watermarkSnapshot,
      ...(params.sessionId != null ? { sessionId: params.sessionId } : {}),
      ...(params.userId != null ? { userId: params.userId } : {}),
      ...(params.materialId != null ? { materialId: params.materialId } : {}),
      ...(params.ipAddress != null ? { ipAddress: params.ipAddress } : {}),
    }
  });
}

// ─── Admin Queries ────────────────────────────────────────────────────────────

export async function getPiracyEvents(params: {
  page: number;
  limit: number;
  severity?: string;
  eventType?: string;
  userId?: string;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, unknown> = {};
  if (params.severity) where["severity"] = params.severity;
  if (params.eventType) where["eventType"] = params.eventType;
  if (params.userId) where["userId"] = params.userId;

  const [events, total] = await Promise.all([
    prisma.contentPiracyEvent.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (params.page - 1) * params.limit,
      take: params.limit,
      include: {
        user: { select: { email: true, fullName: true } },
        material: { select: { titleEn: true, titleTa: true } },
      },
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (prisma.contentPiracyEvent.count as any)({ where: where as unknown }),
  ]);

  return { events, total, pages: Math.ceil(total / params.limit) };
}

export async function getHighRiskUsers(limit = 20) {
  return prisma.viewerSession.groupBy({
    by: ["userId"],
    _sum: { piracyRiskScore: true },
    orderBy: { _sum: { piracyRiskScore: "desc" } },
    take: limit,
  });
}

export async function resolveWatermarkForensics(partialWatermark: string) {
  // Search forensic audit log for matching watermark snapshots
  const logs = await prisma.forensicAuditLog.findMany({
    where: {
      watermarkSnapshot: {
        path: ["userId"],
        string_contains: partialWatermark.toUpperCase(),
      },
    },
    take: 10,
    orderBy: { createdAt: "desc" },
  });
  return logs;
}
