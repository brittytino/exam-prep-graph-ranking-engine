import { NextRequest } from "next/server";
import { z } from "zod";
import { assertRateLimit } from "@/src/common/rate-limit";
import { fail, ok } from "@/src/common/http";
import { requestOtpLogin } from "@/src/modules/auth/service";

const schema = z.object({
  email: z.string().email()
});

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    await assertRateLimit(`auth:otp:${body.email}`, 5, 60 * 10);
    await requestOtpLogin(body.email.toLowerCase());
    return ok({ message: "OTP sent" });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to send OTP", 400);
  }
}
