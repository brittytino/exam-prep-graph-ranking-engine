import { NextRequest, NextResponse } from 'next/server';
import { ok } from '@/src/common/http';
import { createLogger } from '@/src/common/logger';
import { processWebhookEffect } from '@/src/modules/payments/webhookService.server';
import { PaymentsRuntime } from '@/src/modules/payments/paymentsController';
import { Effect } from 'effect';

const log = createLogger('webhook');

// Razorpay requires the raw body for HMAC verification — must read as text
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    const program = processWebhookEffect(rawBody, signature).pipe(
      Effect.map((result) => ok(result)),
      Effect.catchAll((e) => {
        log.warn({ error: e }, 'Webhook processing failed');
        // Always return 200 to Razorpay if it's a known error but not critical
        if ((e as any)._tag === 'InvalidSignatureError') {
          return Effect.succeed(NextResponse.json({ ok: false }, { status: 400 }));
        }
        return Effect.succeed(ok({ received: true })); // default 200
      })
    );

    return await PaymentsRuntime.runPromise(program);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal error";
    log.error({ error: msg }, 'Webhook processing error');
    // Always return 200 to Razorpay (prevent retries for our own errors)
    return ok({ received: true });
  }
}
