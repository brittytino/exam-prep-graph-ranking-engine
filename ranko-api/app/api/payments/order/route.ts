import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createOrder } from "@/src/modules/payments/service";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

const schema = z.object({
  itemType: z.enum(["material", "plan"]),
  itemId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { itemType, itemId } = schema.parse(body);

    const order = await createOrder(session.sub, itemType, itemId);

    return ok({ order });
  } catch (error) {
    return handleError(error, "Failed to create order");
  }
}
