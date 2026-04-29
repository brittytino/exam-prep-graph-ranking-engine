import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getCreatorEarnings, requestWithdrawal } from "@/src/modules/creator-economy/service";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ['creator', 'admin']);
    const data = await getCreatorEarnings(session.sub);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Earnings Fetch Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}

const withdrawSchema = z.object({
  amountPaise: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ['creator', 'admin']);
    const body = await request.json();
    const { amountPaise } = withdrawSchema.parse(body);

    const withdrawal = await requestWithdrawal(session.sub, amountPaise);

    return NextResponse.json({ success: true, withdrawal });
  } catch (error: any) {
    console.error("Withdrawal Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
