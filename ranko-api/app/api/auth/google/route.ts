import { NextRequest, NextResponse } from "next/server";
import { loginWithGoogle } from "@/src/modules/auth/service";
import { setSessionCookie } from "@/src/common/auth";
import { assertRateLimit } from "@/src/common/rate-limit";
import { z } from "zod";
import { fail, ok } from "@/src/common/http";

const schema = z.object({
  idToken: z.string().min(1, "Google ID token is required"),
  targetExamIds: z.array(z.string().uuid()).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    await assertRateLimit(`google:${ip}`, 10, 300);

    const body = await request.json();
    const { idToken, targetExamIds } = schema.parse(body);

    const { token, user } = await loginWithGoogle(idToken, targetExamIds);

    const response = ok({
      user: { id: user.id, email: user.email, role: user.role },
    });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail("Validation error", 400, error.errors);
    }
    if (error.message === "Too many requests") {
      return fail("Too many attempts. Try again later.", 429);
    }
    if (error.message.includes("Invalid") || error.message.includes("expired")) {
      return fail(error.message, 401);
    }
    console.error("Google Login Error:", error);
    return fail("Failed to login with Google", 500);
  }
}
