import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { verifyOtpLogin } from "@/src/modules/auth/service";

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  targetExamIds: z.array(z.string().uuid()).default([])
});

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const result = await verifyOtpLogin(body.email.toLowerCase(), body.otp, body.targetExamIds);
    const response = NextResponse.json({ ok: true, data: { user: result.user } });
    setSessionCookie(response, result.token);
    return response;
  } catch (error) {
    return fail(error instanceof Error ? error.message : "OTP verification failed", 401);
  }
}
