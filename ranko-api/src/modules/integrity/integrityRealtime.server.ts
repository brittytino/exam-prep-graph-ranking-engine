import { Effect } from "effect";
import { getRedis } from "@/src/common/redis";

// Publishes a command to a specific session's SSE stream via Redis Pub/Sub
export const publishIntegrityCommandEffect = (sessionId: string, command: Record<string, unknown>) =>
  Effect.gen(function* () {
    const redis = yield* Effect.sync(() => getRedis());
    const channel = `integrity_stream:${sessionId}`;
    yield* Effect.tryPromise(() => redis.publish(channel, JSON.stringify(command)));
  });

// We'll also use Redis for the active heartbeat timestamps
export const registerHeartbeatEffect = (sessionId: string, tabFingerprint: string) =>
  Effect.gen(function* () {
    const redis = yield* Effect.sync(() => getRedis());
    // Store heartbeat timestamp and the active tab fingerprint
    const key = `integrity_heartbeat:${sessionId}`;
    yield* Effect.tryPromise(() => redis.setex(key, 10, JSON.stringify({ tabFingerprint, timestamp: Date.now() })));
  });

export const getHeartbeatStateEffect = (sessionId: string) =>
  Effect.gen(function* () {
    const redis = yield* Effect.sync(() => getRedis());
    const key = `integrity_heartbeat:${sessionId}`;
    const data = yield* Effect.tryPromise(() => redis.get(key));
    if (!data) return null;
    return JSON.parse(data) as { tabFingerprint: string; timestamp: number };
  });
