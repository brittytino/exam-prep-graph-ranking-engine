import { NextRequest } from 'next/server';
import { requireSession, signSession, setSessionCookie } from '@/src/common/auth';
import { fail } from '@/src/common/http';
import { OnboardingController } from '@/src/modules/onboarding/onboardingController';

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const idempotencyKey = request.headers.get("Idempotency-Key") || undefined;
    const response = await OnboardingController.complete(session.sub, idempotencyKey);
    
    if (response.status === 200) {
      const newToken = await signSession({
        ...session,
        onboardingCompleted: true,
      });
      setSessionCookie(response, newToken);
    }
    
    return response;
  } catch (error) {
    return fail("Unauthorized", 401, "UNAUTHORIZED", error);
  }
}
