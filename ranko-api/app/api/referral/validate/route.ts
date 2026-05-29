import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json({ isValid: false, message: "Code is required" }, { status: 400 });
    }

    // A simple validation schema for the code format
    const codeSchema = z.string().min(1).max(20).regex(/^[a-zA-Z0-9_-]+$/);
    const parseResult = codeSchema.safeParse(code);

    if (!parseResult.success) {
      return NextResponse.json({ isValid: false, message: "Invalid code format" }, { status: 400 });
    }

    const cleanCode = parseResult.data;

    // Look up the code in the referral_codes table
    const result = await db`
      SELECT u.username, u.full_name as "fullName" 
      FROM referral_codes rc
      JOIN users u ON u.id = rc.user_id
      WHERE rc.code = ${cleanCode}
      LIMIT 1
    ` as any[];

    if (result && result.length > 0) {
      return NextResponse.json({
        isValid: true,
        referrerName: result[0].fullName || result[0].username,
        message: "Code valid!"
      });
    } else {
      return NextResponse.json({
        isValid: false,
        message: "Referral code not found"
      }, { status: 404 });
    }
  } catch (error) {
    console.error("[REFERRAL_VALIDATE] Error:", error);
    return NextResponse.json({ isValid: false, message: "Internal server error" }, { status: 500 });
  }
}
