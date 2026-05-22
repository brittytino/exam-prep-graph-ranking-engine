import Razorpay from "razorpay";
import crypto from "crypto";
import { Redacted } from "effect";
import { env } from "@/src/config/env";

let razorpayClient: Razorpay | null = null;

export function getRazorpayClient() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
  }

  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: Redacted.value(env.RAZORPAY_KEY_SECRET)
    });
  }

  return razorpayClient;
}

export function verifyRazorpayWebhook(body: string, signature: string | null) {
  if (!signature || !env.RAZORPAY_WEBHOOK_SECRET) {
    return false;
  }

  const digest = crypto
    .createHmac("sha256", Redacted.value(env.RAZORPAY_WEBHOOK_SECRET))
    .update(body)
    .digest("hex");

  // timingSafeEqual throws on length mismatch; treat malformed signatures as invalid.
  if (digest.length !== signature.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}
