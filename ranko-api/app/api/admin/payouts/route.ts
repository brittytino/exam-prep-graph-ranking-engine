import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { processCreatorPayout, listPendingWithdrawals } from "@/src/modules/creator/payoutsService.server";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const pendingWithdrawals = await listPendingWithdrawals();
    return NextResponse.json({ success: true, data: pendingWithdrawals });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const { withdrawalId } = await request.json();
    
    if (!withdrawalId) {
      return NextResponse.json({ success: false, error: "Withdrawal ID is required" }, { status: 400 });
    }
    
    const payout = await processCreatorPayout(withdrawalId, session.userId);
    return NextResponse.json({ success: true, data: payout });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}
