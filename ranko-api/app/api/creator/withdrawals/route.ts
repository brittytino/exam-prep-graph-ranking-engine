import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { CreatorController } from "@/src/modules/creator-economy/creatorController";
import { handleError } from "@/src/common/http";
import { assertRateLimit, RATE_LIMITS } from "@/src/common/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    await assertRateLimit(`creator:withdrawals:post:${session.sub}`, RATE_LIMITS.PAYMENT.limit, RATE_LIMITS.PAYMENT.window);
    return await CreatorController.requestWithdrawal(request, session.sub);
  } catch (error) {
    return handleError(error, "Failed to request withdrawal");
  }
}
