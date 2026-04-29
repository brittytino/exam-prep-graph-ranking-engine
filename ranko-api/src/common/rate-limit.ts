import { getRedis } from "@/src/common/redis";

export async function assertRateLimit(key: string, limit: number, windowSeconds: number) {
  const redis = getRedis();
  const redisKey = `rl:${key}`;
  const count = await redis.incr(redisKey);

  if (count === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  if (count > limit) {
    throw new Error("Too many requests");
  }
}
