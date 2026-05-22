import { NextRequest } from 'next/server';
import { z } from 'zod';
import { ok, fail, handleError } from '@/src/common/http';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const schema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(USERNAME_REGEX, 'Username may only contain lowercase letters, numbers, and underscores'),
});

const RESERVED_USERNAMES = new Set([
  'admin', 'ranko', 'support', 'help', 'api', 'internal', 'creator',
  'student', 'user', 'me', 'null', 'undefined', 'test', 'demo',
  'www', 'mail', 'email', 'login', 'logout', 'register', 'signup',
]);

export async function GET(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    await assertRateLimit(`username:ip:${ip}`, RATE_LIMITS.USERNAME_CHECK.limit, RATE_LIMITS.USERNAME_CHECK.window);

    const { searchParams } = request.nextUrl;
    const raw = searchParams.get('username') ?? '';

    const parsed = schema.safeParse({ username: raw.toLowerCase() });
    if (!parsed.success) {
      return ok({ available: false, reason: parsed.error.errors[0]?.message });
    }

    const { username } = parsed.data;

    if (RESERVED_USERNAMES.has(username)) {
      return ok({ available: false, reason: 'This username is reserved' });
    }

    // Redis cache hot usernames for 30 seconds
    const redis = getRedis();
    const cacheKey = `username:taken:${username}`;
    const cached = await redis.get(cacheKey);

    if (cached === '1') {
      return ok({ available: false, reason: 'Username is already taken' });
    }

    const existing = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (existing) {
      await redis.setex(cacheKey, 30, '1');
      return ok({ available: false, reason: 'Username is already taken' });
    }

    return ok({ available: true });
  } catch (error) {
    return handleError(error, 'Username check failed');
  }
}
