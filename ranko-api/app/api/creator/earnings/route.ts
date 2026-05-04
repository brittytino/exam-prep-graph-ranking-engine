import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getCreatorEarnings, requestWithdrawal } from "@/src/modules/creator-economy/service";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    const data = await getCreatorEarnings(session.sub);
    return ok({ data });
  } catch (error) {
    return handleError(error, "Failed to fetch earnings");
  }
}

const withdrawSchema = z.object({
  amountPaise: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["creator", "admin"]);
    const body = await request.json();
    const { amountPaise } = withdrawSchema.parse(body);

    const withdrawal = await requestWithdrawal(session.sub, amountPaise);

    return ok({ withdrawal });
  } catch (error) {
    return handleError(error, "Failed to request withdrawal");
  }
}
