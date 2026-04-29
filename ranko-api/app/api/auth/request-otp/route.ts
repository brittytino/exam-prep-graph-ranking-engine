import { NextRequest, NextResponse } from "next/server";
import { requestOtpLogin } from "@/src/modules/auth/service";
import { assertRateLimit } from "@/src/common/rate-limit";
import { z } from "zod";
import { fail, ok } from "@/src/common/http";

const schema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    await assertRateLimit(`otp:${ip}`, 5, 300);

    const body = await request.json();
    const { email } = schema.parse(body);

    await requestOtpLogin(email);

    return ok({ message: "OTP sent to your email" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail("Validation error", 400, error.errors);
    }
    if (error.message === "Too many requests") {
      return fail("Too many OTP requests. Try again later.", 429);
    }
    console.error("OTP Request Error:", error);
    return fail("Failed to send OTP", 500);
  }
}
