import { NextRequest, NextResponse } from "next/server";
import { verifyOtpLogin } from "@/src/modules/auth/service";
import { setSessionCookie } from "@/src/common/auth";
import { assertRateLimit } from "@/src/common/rate-limit";
import { z } from "zod";
import { fail, handleError, ok } from "@/src/common/http";
const schema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
  targetExamIds: z.array(z.string().uuid()).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    await assertRateLimit(`otp-verify:${ip}`, 10, 300);

    const body = await request.json();
    const { email, otp, targetExamIds } = schema.parse(body);

    const { token, user } = await verifyOtpLogin(email, otp, targetExamIds);

    const response = ok({
      user: { id: user.id, email: user.email, role: user.role },
    });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    return handleError(error, "Validation error");
  }
}