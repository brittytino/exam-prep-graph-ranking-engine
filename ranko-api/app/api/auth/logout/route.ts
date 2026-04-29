import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/src/common/auth";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response);
  return response;
}
