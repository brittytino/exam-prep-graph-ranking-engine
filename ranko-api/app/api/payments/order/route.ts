import { NextRequest, NextResponse } from 'next/server';
import { handleError } from '@/src/common/http';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';
import { requireSession } from '@/src/common/auth';
import { PaymentsController } from '@/src/modules/payments/paymentsController';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireSession(request);
    await assertRateLimit(`payment:${session.sub}`, RATE_LIMITS.PAYMENT.limit, RATE_LIMITS.PAYMENT.window);

    return (await PaymentsController.createOrder(request, session.sub)) as any;
  } catch (error) {
    return handleError(error, 'Failed to create payment order');
  }
}
