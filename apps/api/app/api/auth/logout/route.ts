import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/src/common/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true, data: { message: "Logged out" } });
  clearSessionCookie(response);
  return response;
}
