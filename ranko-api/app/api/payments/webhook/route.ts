import { NextRequest } from "next/server";
import { Effect } from "effect";
import { processWebhookEffect } from "@/src/modules/payments/webhookService.server";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    
    // Stripe uses stripe-signature, Razorpay uses x-razorpay-signature
    const razorpaySignature = request.headers.get("x-razorpay-signature");
    const stripeSignature = request.headers.get("stripe-signature");

    const provider = stripeSignature ? "stripe" : "razorpay";
    const signature = stripeSignature || razorpaySignature || null;

    if (!signature) {
      return new Response("Missing signature", { status: 400 });
    }

    const result = await Effect.runPromise(
      processWebhookEffect(rawBody, signature, provider)
    );

    if (result.duplicate) {
      return new Response("Already processed", { status: 200 });
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Webhook processing failed", error);
    return new Response(error instanceof Error ? error.message : "Webhook error", { status: 400 });
  }
}
