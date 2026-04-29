import { NextRequest, NextResponse } from "next/server";
import { verifyOtpLogin } from "@/src/modules/auth/service";
import { setSessionCookie } from "@/src/common/auth";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  targetExamIds: z.array(z.string().uuid()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, otp, targetExamIds } = schema.parse(body);

    const { token, user } = await verifyOtpLogin(email, otp, targetExamIds);

    const response = NextResponse.json({ success: true, user, token });
    setSessionCookie(response, token);

    return response;
  } catch (error: any) {
    console.error("Error in verify-otp:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Invalid OTP" },
      { status: 401 }
    );
  }
}
