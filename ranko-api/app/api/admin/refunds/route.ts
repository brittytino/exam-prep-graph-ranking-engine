import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { processRefund } from "@/src/modules/payments/refundsService.server";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const transactions = await db`
      SELECT t.*, u.email as user_email
      FROM transactions t
      JOIN users u ON u.id = t.user_id
      WHERE t.status = 'paid' OR t.status = 'refunded'
      ORDER BY t.created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ success: true, data: transactions });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const { transactionId, reason } = await request.json();
    
    if (!transactionId) {
      return NextResponse.json({ success: false, error: "Transaction ID is required" }, { status: 400 });
    }
    
    const refund = await processRefund(transactionId, reason);
    return NextResponse.json({ success: true, data: refund });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Internal Server Error" }, { status: 500 });
  }
}
