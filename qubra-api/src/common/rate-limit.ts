import { getRedis } from '@/src/common/redis';
import { createLogger } from '@/src/common/logger';

const log = createLogger('rate-limiter');

/**
 * Sliding window rate limiter using Redis sorted sets.
 * More accurate than fixed-window — prevents burst abuse at window boundaries.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const redis = getRedis();
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = now - windowMs;
  const redisKey = `rl:sw:${key}`;

  // Use pipeline for atomicity
  const pipe = redis.pipeline();
  pipe.zremrangebyscore(redisKey, '-inf', windowStart);
  pipe.zadd(redisKey, now, `${now}-${Math.random()}`);
  pipe.zcard(redisKey);
  pipe.pexpire(redisKey, windowMs);
  const results = await pipe.exec();

  if (!results) {
    // Redis error: fail open (allow the request)
    log.warn({ key }, 'Rate limiter Redis error — failing open');
    return { allowed: true, remaining: limit, resetAt: Math.floor((now + windowMs) / 1000) };
  }

  const count = results[2]?.[1] as number ?? 0;
  const remaining = Math.max(0, limit - count);
  const resetAt = Math.floor((now + windowMs) / 1000);

  if (count > limit) {
    log.warn({ key, count, limit }, 'Rate limit exceeded');
    return { allowed: false, remaining: 0, resetAt };
  }

  return { allowed: true, remaining, resetAt };
}

/**
 * Assert rate limit — throws AppError with 429 if limit exceeded.
 * Use in API routes for clean inline checks.
 */
export async function assertRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<void> {
  const { allowed, remaining, resetAt } = await checkRateLimit(key, limit, windowSeconds);
  if (!allowed) {
    const error = new Error(`Rate limit exceeded. Try again at ${new Date(resetAt * 1000).toISOString()}`);
    (error as Error & { statusCode: number; retryAfter: number }).statusCode = 429;
    (error as Error & { statusCode: number; retryAfter: number }).retryAfter = resetAt;
    throw error;
  }
}

// Pre-configured rate limiters for common use cases
export const RATE_LIMITS = {
  OTP_SEND:        { limit: 3,   window: 600  }, // 3 per 10 min per email
  OTP_VERIFY:      { limit: 5,   window: 900  }, // 5 attempts per 15 min
  AUTH_IP:         { limit: 20,  window: 60   }, // 20 auth attempts per min per IP
  API_DEFAULT:     { limit: 100, window: 60   }, // 100 req/min per IP (public)
  API_AUTHED:      { limit: 200, window: 60   }, // 200 req/min per user (authenticated)
  PAYMENT:         { limit: 5,   window: 60   }, // 5 payments per min per user
  ANSWER_SYNC:     { limit: 60,  window: 60   }, // 60 answer syncs per min per user
  MATERIAL_ACCESS: { limit: 10,  window: 60   }, // 10 signed URL requests per min per user
  USERNAME_CHECK:  { limit: 30,  window: 60   }, // 30 username checks per min per IP
  SEARCH:          { limit: 20,  window: 60   }, // 20 searches per min per IP
  ADMIN:           { limit: 300, window: 60   }, // 300 admin requests per min
  TEST_GENERATE:   { limit: 10,  window: 3600 }, // 10 test generations per hour per user
} as const;
