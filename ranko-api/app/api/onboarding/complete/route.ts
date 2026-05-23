import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { fail } from '@/src/common/http';
import { OnboardingController } from '@/src/modules/onboarding/onboardingController';

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const idempotencyKey = request.headers.get("Idempotency-Key") || undefined;
    return await OnboardingController.complete(session.sub, idempotencyKey);
  } catch (error) {
    return fail("Unauthorized", 401, "UNAUTHORIZED", error);
  }
}
