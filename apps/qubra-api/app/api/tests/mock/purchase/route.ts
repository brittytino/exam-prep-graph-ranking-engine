import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { purchaseMockTest } from "@/src/modules/tests/mock.service";
import { fail, handleError, ok } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    
    if (!body.productId || !body.method) {
      return fail("Missing productId or method", 400);
    }
    
    const access = await purchaseMockTest(session.sub, body.productId, body.method);
    return ok({ access });
  } catch (error) {
    return handleError(error, "Failed to purchase mock test");
  }
}
