import { NextRequest } from 'next/server';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { AuthController } from '@/src/modules/auth/authController';
import { handleError } from '@/src/common/http';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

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