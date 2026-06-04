import { NextRequest } from 'next/server';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { AuthController } from '@/src/modules/auth/authController';
import { handleError, ok } from '@/src/common/http';
import { checkRateLimit } from '@/src/common/rateLimiter';

export async function POST(request: NextRequest) {
  try {
    const clone = request.clone();
    const { email } = await clone.json();
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

    // Rate limits: 3 attempts per 10 minutes per IP
    const ipRateLimit = await checkRateLimit(`rate-limit:otp:ip:${ip}`, 3, 600);
    if (!ipRateLimit.success) {
      return new Response(JSON.stringify({ error: 'Too many requests from this IP. Try again later.' }), { status: 429 });
    }

    // Rate limits: 3 attempts per 10 minutes per Email
    const emailRateLimit = await checkRateLimit(`rate-limit:otp:email:${email}`, 3, 600);
    if (!emailRateLimit.success) {
      return new Response(JSON.stringify({ error: 'Too many OTP requests for this email. Try again later.' }), { status: 429 });
    }

    if (!email) {
      return new Response('Email is required', { status: 400 });
    }

    // Rate limit by IP
    await assertRateLimit(`otp:ip:${ip}`, RATE_LIMITS.AUTH_IP.limit, RATE_LIMITS.AUTH_IP.window);

    // Since we stream the body to the controller, we clone the request so we can extract the email for rate-limiting
    // or just let the controller handle it. For now, let's just pass the request to the controller.
    // Wait, the body can only be read once. So we should read it here, or just let the controller do it.
    // Actually, passing the request directly to the controller is cleaner.
    return await AuthController.requestOtp(request);
  } catch (error) {
    return handleError(error, 'Failed to send OTP');
  }
}