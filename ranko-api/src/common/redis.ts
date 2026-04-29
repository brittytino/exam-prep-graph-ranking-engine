import Redis from "ioredis";
import { env } from "@/src/config/env";

let client: Redis | null = null;

export function getRedis() {
  if (!client) {
    client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true
    });
  }
  return client;
}
