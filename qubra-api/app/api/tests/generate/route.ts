import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { TestsController } from '@/src/modules/tests/testsController';

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    await assertRateLimit(`test-generate:${session.sub}`, RATE_LIMITS.TEST_GENERATE.limit, RATE_LIMITS.TEST_GENERATE.window);
    return await TestsController.generateSession(request, session.sub);
  } catch (error) {
    return handleError(error, 'Failed to generate test session');
  }
}

