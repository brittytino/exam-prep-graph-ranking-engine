import crypto from "crypto";
import * as Repo from "./protectedContentRepository.server";
import { generateForensicWatermark } from "./watermarkEngine.server";
import {
  ViewerSessionExpiredError,
  ViewerSessionInvalidError,
  ContentAccessDeniedError,
  ConcurrentViewLimitError,
} from "./protectedContentErrors";
import type { CreateViewerSessionDto, RefreshSessionDto, PiracyEventDto } from "./protectedContentSchema";

const DEFAULT_SESSION_TTL_MINUTES = 120;
const MAX_CONCURRENT_SESSIONS = 2;

function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

// ─── Create Protected Viewer Session ─────────────────────────────────────────

export async function createProtectedSession(
  userId: string,
  dto: CreateViewerSessionDto,
  ipAddress: string
) {
  // 1. Check material access (subscription / purchase)
  const access = await Repo.checkMaterialAccess(userId, dto.materialId);
  if (!access.allowed) {
    if (access.error === "app_only") {
      throw new ContentAccessDeniedError({
        message: "This content is only available in the Ranko mobile app.",
        appOnlyAccess: true,
      });
    }
    if (access.error === "subscription_required") {
      throw new ContentAccessDeniedError({
        message: "Active subscription or purchase required to view this content.",
        requiresSubscription: true,
      });
    }
    throw new ContentAccessDeniedError({ message: access.error ?? "Access denied" });
  }

  // 2. Enforce concurrent view limit
  const policy = access.policy;
  const maxConcurrent = policy?.maxConcurrentViews ?? MAX_CONCURRENT_SESSIONS;
  const currentCount = await Repo.getConcurrentSessionCount(userId, dto.materialId);
  if (currentCount >= maxConcurrent) {
    throw new ConcurrentViewLimitError({
      message: `Maximum concurrent sessions (${maxConcurrent}) exceeded. Close another session first.`,
      currentCount,
      maxAllowed: maxConcurrent,
    });
  }

  // 3. Get user info for watermark
  const userInfo = await Repo.getUserForWatermark(userId);

  // 4. Mint session token
  const sessionToken = generateSessionToken();
  const sessionId = crypto.randomUUID();
  const ttlMinutes = policy?.sessionTtlMinutes ?? DEFAULT_SESSION_TTL_MINUTES;
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  // 5. Generate forensic watermark
  const watermarkPayload = generateForensicWatermark({
    userId,
    email: userInfo?.email ?? userId,
    phone: userInfo?.phone ?? null,
    ip: ipAddress,
    sessionId,
  });

  // 6. Persist session to DB + Redis
  const session = await Repo.createViewerSessionRecord({
    userId,
    materialId: dto.materialId,
    sessionToken,
    ...(dto.deviceFingerprint != null ? { deviceFingerprint: dto.deviceFingerprint } : {}),
    ipAddress,
    ...(dto.userAgent != null ? { userAgent: dto.userAgent } : {}),
    watermarkPayload,
    expiresAt,
  });

  // 7. Write forensic audit log
  await Repo.createForensicAuditEntry({
    sessionId: session.id,
    userId,
    materialId: dto.materialId,
    action: "session_created",
    watermarkSnapshot: watermarkPayload as object,
    ipAddress,
  });

  return {
    sessionToken,
    expiresAt: expiresAt.toISOString(),
    watermarkPayload,
    policy: {
      watermarkEnabled: policy?.watermarkEnabled ?? true,
      moireEnabled: policy?.moireEnabled ?? true,
      screenshotBlocking: policy?.screenshotBlocking ?? true,
      appOnlyAccess: policy?.appOnlyAccess ?? false,
      securityLevel: policy?.securityLevel ?? 1,
    },
  };
}

// ─── Refresh / Heartbeat ──────────────────────────────────────────────────────

export async function refreshViewerSession(dto: RefreshSessionDto) {
  const existing = await Repo.getViewerSessionFromRedis(dto.sessionToken);
  if (!existing) {
    throw new ViewerSessionExpiredError({ message: "Session has expired. Please re-open the material." });
  }

  const newExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // Extend by 30 min on heartbeat
  await Repo.refreshViewerSessionTtl(dto.sessionToken, newExpiresAt);

  return { expiresAt: newExpiresAt.toISOString() };
}

// ─── Validate Session (used by chunk proxy) ───────────────────────────────────

export async function validateViewerSession(sessionToken: string) {
  const session = await Repo.getViewerSessionFromRedis(sessionToken);
  if (!session) {
    throw new ViewerSessionExpiredError({ message: "Session expired or invalid." });
  }
  if (new Date(session.expiresAt) < new Date()) {
    throw new ViewerSessionExpiredError({ message: "Session has expired." });
  }
  return session;
}

// ─── Terminate Session ────────────────────────────────────────────────────────

export async function terminateSession(sessionToken: string) {
  await Repo.terminateViewerSession(sessionToken);
}

// ─── Record Piracy Event ──────────────────────────────────────────────────────

export async function recordPiracyEvent(dto: PiracyEventDto, ipAddress: string) {
  const session = await Repo.getViewerSessionFromRedis(dto.sessionToken);
  if (!session) {
    // Session may be gone — still try to log what we can
    return;
  }

  await Repo.recordPiracyEvent({
    sessionId: session.sessionId,
    userId: session.userId,
    materialId: session.materialId,
    eventType: dto.eventType,
    severity: dto.severity,
    metadata: { ...dto.metadata, ipAddress },
    ipAddress,
  });
}
