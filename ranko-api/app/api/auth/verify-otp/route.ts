import { NextRequest } from 'next/server';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { AuthController } from '@/src/modules/auth/authController';
import { handleError } from '@/src/common/http';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

    await assertRateLimit(`otp:verify:ip:${ip}`, RATE_LIMITS.OTP_VERIFY.limit, RATE_LIMITS.OTP_VERIFY.window);

    return await AuthController.verifyOtp(request);
  } catch (error) {
    return handleError(error, 'OTP verification failed');
  }
}