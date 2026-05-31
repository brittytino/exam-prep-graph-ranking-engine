import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Effect } from 'effect';
import * as authService from '@/src/modules/auth/authService.server';

vi.mock('@/src/common/redis.server', () => ({
  setCache: vi.fn(() => Effect.succeed('OK')),
  getCache: vi.fn(() => Effect.succeed(null)),
  delCache: vi.fn(() => Effect.succeed(1)),
}));

vi.mock('@/src/jobs/queues', () => ({
  enqueueEmail: vi.fn(() => Effect.succeed('enqueued')),
}));

vi.mock('@/src/modules/auth/authRepository.server', () => ({
  getUserByEmail: vi.fn(),
  createUserWithOtp: vi.fn(),
  createOtp: vi.fn(),
  verifyOtp: vi.fn(),
  updateUserVerification: vi.fn(),
}));

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should request OTP successfully', async () => {
    const Repo = await import('@/src/modules/auth/authRepository.server');
    vi.mocked(Repo.createOtp).mockReturnValue(Effect.succeed({ id: 'otp-id', email: 'test@example.com' }) as any);
    
    await Effect.runPromise(authService.requestOtpLoginEffect('test@example.com') as any);
    expect(Repo.createOtp).toHaveBeenCalled();
  });
});
