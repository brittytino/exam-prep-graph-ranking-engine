import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    
    const transactions = await db`
      SELECT 
        t.id, 
        t.amount_paise, 
        t.currency, 
        t.status, 
        t.item_type, 
        t.item_id, 
        t.payment_method, 
        t.created_at
      FROM transactions t
      WHERE t.user_id = ${session.sub}
      ORDER BY t.created_at DESC
      LIMIT 100
    `;
    
    return ok({ transactions });
  } catch (error) {
    return handleError(error, "Failed to fetch transactions");
  }
}
