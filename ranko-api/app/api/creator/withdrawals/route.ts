import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { requestWithdrawal } from "@/src/modules/creator-economy/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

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
    return handleError(error, "Validation error");
  }
}
