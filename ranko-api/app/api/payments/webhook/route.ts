import { NextRequest } from "next/server";
import { fail, ok } from "@/src/common/http";
import { processRazorpayWebhook } from "@/src/modules/payments/service";

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("x-razorpay-signature");
    const rawBody = await request.text();
    const result = await processRazorpayWebhook(rawBody, signature);
    return ok(result);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Webhook processing failed", 400);
  }
}
