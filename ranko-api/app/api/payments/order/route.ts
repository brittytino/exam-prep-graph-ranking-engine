import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createOrder } from "@/src/modules/payments/service";
import { z } from "zod";

const schema = z.object({
  itemType: z.enum(['material', 'plan']),
  itemId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { itemType, itemId } = schema.parse(body);

    const order = await createOrder(session.sub, itemType, itemId);

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("Order Creation Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
