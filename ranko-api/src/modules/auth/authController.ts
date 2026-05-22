import { NextRequest, NextResponse } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import { env } from "@/src/config/env";
import * as AuthService from "./authService.server";
import { RequestOtpSchema, VerifyOtpSchema, GoogleLoginSchema } from "./authSchema";

export const AuthRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export function setSessionCookie(response: NextResponse, token: string): void {
  const isLocalhost = env.APP_BASE_URL.includes("localhost") || env.WEB_BASE_URL.includes("localhost");
  const isProd = process.env.NODE_ENV === "production" && !isLocalhost;

  response.cookies.set("rk_session", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 86400,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set("rk_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export class AuthController {
  static async requestOtp(request: NextRequest) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(RequestOtpSchema)(body);

      const program = AuthService.requestOtpLoginEffect(parsed.email).pipe(
        Effect.map(() => ok({ message: "If an account exists, an OTP has been sent." })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "AccountLockedError": return Effect.succeed(fail(e.message, 429, "RATE_LIMIT_EXCEEDED", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await AuthRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request payload", 400, "VALIDATION_ERROR", error);
    }
  }

  static async verifyOtp(request: NextRequest) {
    try {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      const userAgent = request.headers.get("user-agent") ?? undefined;
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(VerifyOtpSchema)(body);

      const program = AuthService.verifyOtpLoginEffect(parsed.email, parsed.otp, parsed.targetExamIds).pipe(
        Effect.tap((res) => Effect.sync(() => {
          if (parsed.fingerprint) {
            import("./authRepository.server").then(repo => {
              repo.recordDeviceRaw(res.user.id, parsed.fingerprint as string, ip, userAgent).pipe(
                Effect.catchAll(() => Effect.succeed(null)),
                AuthRuntime.runPromise
              );
            });
          }
        })),
        Effect.map((res) => {
          const response = ok(res);
          setSessionCookie(response, res.token);
          return response;
        }),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "AccountLockedError": return Effect.succeed(fail(e.message, 429, "RATE_LIMIT_EXCEEDED", e.details));
            case "InvalidOtpError": return Effect.succeed(fail(e.message, 401, "UNAUTHORIZED", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await AuthRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request payload", 400, "VALIDATION_ERROR", error);
    }
  }

  static async googleLogin(request: NextRequest) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(GoogleLoginSchema)(body);

      const program = AuthService.loginWithGoogleEffect(parsed.idToken, parsed.targetExamIds).pipe(
        Effect.map((res) => {
          const response = ok(res);
          setSessionCookie(response, res.token);
          return response;
        }),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "GoogleOAuthError": return Effect.succeed(fail(e.message, 401, "UNAUTHORIZED", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await AuthRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request payload", 400, "VALIDATION_ERROR", error);
    }
  }
}
