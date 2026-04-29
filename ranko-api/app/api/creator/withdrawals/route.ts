import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { requestWithdrawal } from "@/src/modules/creator-economy/service";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { amountPaise } = z.object({
      amountPaise: z.number().int().min(10000),
    }).parse(body);

    const withdrawal = await requestWithdrawal(session.sub, amountPaise);
    return ok(withdrawal);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Withdrawal Error:", error);
    return fail("Failed to request withdrawal", 500);
  }
}
