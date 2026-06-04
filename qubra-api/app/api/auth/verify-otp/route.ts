import { NextRequest } from 'next/server';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { AuthController } from '@/src/modules/auth/authController';
import { handleError } from '@/src/common/http';
import { checkRateLimit } from '@/src/common/rateLimiter';

export async function POST(request: NextRequest) {
  try {
    const clone = request.clone();
    const { email } = await clone.json();
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

    // Rate limits: 5 attempts per 10 minutes per IP
    const ipRateLimit = await checkRateLimit(`rate-limit:verify-otp:ip:${ip}`, 5, 600);
    if (!ipRateLimit.success) {
      return new Response(JSON.stringify({ error: 'Too many verification attempts from this IP. Try again later.' }), { status: 429 });
    }

    // Rate limits: 5 attempts per 10 minutes per Email
    const emailRateLimit = await checkRateLimit(`rate-limit:verify-otp:email:${email}`, 5, 600);
    if (!emailRateLimit.success) {
      return new Response(JSON.stringify({ error: 'Too many verification attempts for this email. Try again later.' }), { status: 429 });
    }

    if (!email) {
      return new Response('Email is required', { status: 400 });
    }

    await assertRateLimit(`otp:verify:ip:${ip}`, RATE_LIMITS.OTP_VERIFY.limit, RATE_LIMITS.OTP_VERIFY.window);

    return await AuthController.verifyOtp(request);
  } catch (error) {
    return handleError(error, 'OTP verification failed');
  }
}