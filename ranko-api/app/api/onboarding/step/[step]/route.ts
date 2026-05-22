import { NextRequest } from 'next/server';
import { fail } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import { OnboardingController } from '@/src/modules/onboarding/onboardingController';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ step: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    const stepNum = parseInt(params.step, 10);

    if (isNaN(stepNum) || stepNum < 1 || stepNum > 4) {
      return fail('Invalid step number. Must be between 1 and 4.', 400, 'VALIDATION_ERROR');
    }

    return await OnboardingController.saveStep(request, session.sub, stepNum);
  } catch (error) {
    return fail("Unauthorized", 401, "UNAUTHORIZED", error);
  }
}
