import { getRedis } from './redis';

export const checkRateLimit = async (
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ success: boolean; resetAt: number }> => {
  const redis = await getRedis();
  const now = Date.now();
  const windowStart = now - windowSeconds * 1000;

  // Clear old entries
  await redis.zremrangebyscore(key, 0, windowStart);

  // Count current entries
  const currentCount = await redis.zcard(key);

  if (currentCount >= limit) {
    // Determine when the oldest entry drops off
    const oldestEntry = await redis.zrange(key, 0, 0, 'WITHSCORES');
    let resetAt = now + windowSeconds * 1000;
    if (oldestEntry.length > 1) {
      resetAt = Number(oldestEntry[1]) + windowSeconds * 1000;
    }
    return { success: false, resetAt };
  }

  // Add the new request
  await redis.zadd(key, now, `${now}-${Math.random()}`);
  await redis.expire(key, windowSeconds);

  return { success: true, resetAt: now + windowSeconds * 1000 };
};
