import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { verifyPayment } from "@/src/modules/payments/service";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

const schema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = schema.parse(body);

    const tx = await verifyPayment(session.sub, razorpayOrderId, razorpayPaymentId, razorpaySignature);

    return ok({ transaction: tx });
  } catch (error) {
    return handleError(error, "Failed to verify payment");
  }
}
