import Razorpay from "razorpay";
import crypto from "crypto";
import { env } from "@/src/config/env";

export const razorpayClient = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET
});

export function verifyRazorpayWebhook(body: string, signature: string | null) {
  if (!signature) {
    return false;
  }

  const digest = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  // timingSafeEqual throws on length mismatch; treat malformed signatures as invalid.
  if (digest.length !== signature.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}
