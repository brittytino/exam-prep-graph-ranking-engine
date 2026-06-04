import Redis from "ioredis";
import { env } from "@/src/config/env";
import { Redacted } from "effect";

let client: Redis | null = null;

export function getRedis() {
  if (!client) {
    client = new Redis(Redacted.value(env.REDIS_URL), {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      retryStrategy(times) {
        return Math.min(times * 50, 2000);
      }
    });
    client.on('error', () => {
      // silently swallow connection errors
    });
  }
  return client;
}
