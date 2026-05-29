import { describe, it, expect, vi } from 'vitest';
import { checkRateLimit } from '../../src/common/rateLimiter';

// Mock Redis
vi.mock('../../src/common/redis', () => ({
  getRedis: () => ({
    zremrangebyscore: vi.fn().mockResolvedValue(0),
    zcard: vi.fn().mockResolvedValue(0), // under limit
    zrange: vi.fn().mockResolvedValue([]),
    zadd: vi.fn().mockResolvedValue(1),
    expire: vi.fn().mockResolvedValue(1),
  }),
}));

describe('Rate Limiter', () => {
  it('should allow requests under the limit', async () => {
    const res = await checkRateLimit('test-key', 3, 60);
    expect(res.success).toBe(true);
  });
});
