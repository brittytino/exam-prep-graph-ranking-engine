import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import { TestsController } from '@/src/modules/tests/testsController';

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return await TestsController.generateSession(request, session.sub);
  } catch (error) {
    return handleError(error, 'Failed to generate test session');
  }
}
