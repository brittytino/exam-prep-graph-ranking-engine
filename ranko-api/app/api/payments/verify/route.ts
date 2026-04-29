import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { verifyPayment } from "@/src/modules/payments/service";
import { z } from "zod";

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

    return NextResponse.json({ success: true, transaction: tx });
  } catch (error: any) {
    console.error("Payment Verification Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
