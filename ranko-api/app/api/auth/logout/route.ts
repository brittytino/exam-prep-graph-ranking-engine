import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/src/common/auth";
import { handleError, ok } from "@/src/common/http";
export async function POST(request: NextRequest) {
  const response = ok({ message: "Logged out successfully" });
  clearSessionCookie(response);
  return response;
}
