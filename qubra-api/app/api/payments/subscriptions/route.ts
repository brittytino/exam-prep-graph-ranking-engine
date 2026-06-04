import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { prisma as db } from '@/src/common/prisma';
import { getRazorpayClient } from '@/src/common/razorpay';
import { handleError } from '@/src/common/http';
import { assertRateLimit, RATE_LIMITS } from '@/src/common/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const userId = session.sub;
    await assertRateLimit(`subscriptions:get:${userId}`, RATE_LIMITS.API_AUTHED.limit, RATE_LIMITS.API_AUTHED.window);

    const subscriptions = await db.subscription.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, subscriptions });
  } catch (error) {
    return handleError(error, 'Failed to fetch subscriptions');
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const userId = session.sub;
    await assertRateLimit(`subscriptions:delete:${userId}`, RATE_LIMITS.API_AUTHED.limit, RATE_LIMITS.API_AUTHED.window);
    
    // Parse subscription ID from query parameters or body
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, message: 'Missing subscription id' }, { status: 400 });

    const subscription = await db.subscription.findUnique({
      where: { id },
      include: { transaction: true }
    });

    if (!subscription || subscription.userId !== userId) {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }

    if (subscription.status !== 'active') {
      return NextResponse.json({ success: false, message: 'Subscription is not active' }, { status: 400 });
    }

    const rzpSubId = (subscription.transaction.metadataJson as any)?.subscriptionId;

    if (rzpSubId) {
      const razorpay = getRazorpayClient();
      await razorpay.subscriptions.cancel(rzpSubId, false);
    }

    await db.subscription.update({
      where: { id },
      data: { autoRenew: false, status: 'cancelled', cancelledAt: new Date() }
    });

    return NextResponse.json({ success: true, message: 'Subscription cancelled successfully' });
  } catch (error) {
    return handleError(error, 'Failed to cancel subscription');
  }
}
