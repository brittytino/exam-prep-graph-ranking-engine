import { NextRequest } from "next/server";
import { db } from "@/src/common/db";
import { ok, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const plans = await db`
      SELECT * FROM pricing_plans 
      WHERE is_active = true 
      ORDER BY amount_paise ASC
    `;
    return ok({ plans });
  } catch (error) {
    return handleError(error, "Failed to fetch pricing plans");
  }
}
