import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createPaymentOrder } from "@/src/modules/payments/service";

const schema = z.object({
  itemType: z.enum(["material", "test_pack", "subscription"]),
  itemId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  currency: z.string().length(3).optional()
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const body = schema.parse(await request.json());
    const payload = await createPaymentOrder({
      userId: session.sub,
      itemType: body.itemType,
      itemId: body.itemId,
      amountPaise: body.amountPaise,
      currency: body.currency
    });
    return ok(payload, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create payment order", 400);
  }
}
