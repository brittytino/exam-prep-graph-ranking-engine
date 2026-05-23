import { getRedis } from "@/src/common/redis";
import { recordPiracyEvent } from "./protectedContentRepository.server";

// Rate limit: max 200 page requests per session per 10 minutes
const PAGE_RATE_LIMIT = 200;
const PAGE_RATE_WINDOW_SECONDS = 600;

export async function checkPageRateLimit(sessionToken: string): Promise<{ allowed: boolean; remaining: number }> {
  const redis = getRedis();
  const key = `rl:pages:${sessionToken}`;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, PAGE_RATE_WINDOW_SECONDS);
  }
  return {
    allowed: count <= PAGE_RATE_LIMIT,
    remaining: Math.max(0, PAGE_RATE_LIMIT - count),
  };
}

// Piracy risk score calculator
export function calculateEventRisk(eventType: string): "low" | "medium" | "high" | "critical" {
  switch (eventType) {
    case "recording_detected":
    case "session_replay_attempt":
      return "critical";
    case "screenshot_attempt":
    case "automation_detected":
      return "high";
    case "devtools_open":
    case "iframe_embed":
      return "medium";
    default:
      return "low";
  }
}

// Flag high-risk users when risk score exceeds threshold
export async function evaluateAndFlagHighRisk(params: {
  sessionId: string;
  userId: string;
  materialId: string;
  eventType: string;
  metadata: Record<string, unknown>;
  ipAddress?: string;
}) {
  const severity = calculateEventRisk(params.eventType);

  await recordPiracyEvent({
    ...params,
    severity,
  });

  // For critical events, also write to activity log for admin alerts
  if (severity === "critical" || severity === "high") {
    const prisma = (await import("@/src/common/prisma")).default;
    await prisma.activityLog.create({
      data: {
        userId: params.userId,
        eventType: "piracy_detected",
        entityType: "material",
        entityId: params.materialId,
        metadata: {
          eventType: params.eventType,
          severity,
          sessionId: params.sessionId,
          ...params.metadata,
        },
      },
    }).catch(() => { /* non-critical */ });
  }
}
