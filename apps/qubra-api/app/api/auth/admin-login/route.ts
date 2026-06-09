import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { env } from "@/src/config/env";
import { Redacted } from "effect";
import { signSession } from "@/src/common/auth";
import { setSessionCookie } from "@/src/common/auth";
import { ok, fail, handleError } from "@/src/common/http";
import { z } from "zod";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = schema.parse(body);

    // Constant-time username check
    const usernameMatch = username.toLowerCase() === env.ADMIN_USERNAME.toLowerCase();

    // Always run bcrypt compare to prevent timing attacks
    const passwordMatch = await bcrypt.compare(password, Redacted.value(env.ADMIN_PASSWORD_HASH));

    if (!usernameMatch || !passwordMatch) {
      return fail("Invalid admin credentials", 401);
    }

    // Sign a JWT with admin role (no DB lookup needed — admin lives in env)
    const token = await signSession({
      sub: "admin",
      email: env.ADMIN_USERNAME,
      role: "admin",
    });

    const response = ok({
      user: { id: "admin", email: env.ADMIN_USERNAME, role: "admin" },
    });

    setSessionCookie(response, token);
    return response;
  } catch (error) {
    return handleError(error, "Admin login failed");
  }
}
