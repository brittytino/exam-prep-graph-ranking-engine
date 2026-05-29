import { Effect } from "effect";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/src/config/env";
import { RedisService, getCache, incrCache, expireCache, delCache } from "@/src/common/redis.server";
import { Database } from "@/src/common/prisma.server";
import { enqueueEmail } from "@/src/jobs/queues";
import * as Repo from "./authRepository.server";
import {
  AccountLockedError,
  InvalidOtpError,
  InvalidTokenError,
  GoogleOAuthError,
} from "./authErrors";
import { UserRole, AuthResponse, UserSessionPayload } from "./authTypes";

const LOCKOUT_MAX_ATTEMPTS = 5;
const LOCKOUT_WINDOW_SECONDS = 900; // 15 minutes
import { Redacted } from "effect";
const secret = new TextEncoder().encode(Redacted.value(env.JWT_SECRET));

export const signSession = (payload: Omit<UserSessionPayload, "jti">) =>
  Effect.tryPromise({
    try: async () => {
      const jti = crypto.randomUUID();
      return new SignJWT({ ...payload, jti })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(env.JWT_EXPIRES_IN)
        .sign(secret);
    },
    catch: (e) => new Error(`Failed to sign token: ${e}`)
  });

export const verifySession = (token: string) =>
  Effect.tryPromise({
    try: async () => {
      const { payload } = await jwtVerify<UserSessionPayload>(token, secret);
      return payload;
    },
    catch: (e) => new InvalidTokenError({ message: "Invalid session token", details: e })
  });

const getLockoutKey = (email: string) => `auth:attempts:${email}`;

export const checkLockout = (email: string) =>
  Effect.gen(function* () {
    const key = getLockoutKey(email);
    const val = yield* getCache(key);
    const attempts = val ? parseInt(val, 10) : 0;
    if (attempts >= LOCKOUT_MAX_ATTEMPTS) {
      return yield* Effect.fail(
        new AccountLockedError({ message: "Account locked. Try again later.", retryAfter: 900 })
      );
    }
  });

const incrementLockout = (email: string) =>
  Effect.gen(function* () {
    const key = getLockoutKey(email);
    const count = yield* incrCache(key);
    if (count === 1) {
      yield* expireCache(key, LOCKOUT_WINDOW_SECONDS);
    }
    return count;
  });

export const requestOtpLoginEffect = (email: string) =>
  Effect.gen(function* () {
    yield* checkLockout(email);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const rounds = process.env.NODE_ENV === "test" ? 4 : 10;
    
    const codeHash = yield* Effect.tryPromise({
      try: () => bcrypt.hash(otp, rounds),
      catch: (e) => new Error(`Hashing failed: ${e}`)
    });
    
    const expiresAt = new Date(Date.now() + env.OTP_EXPIRES_MINUTES * 60000);

    yield* Repo.createOtp(email, codeHash, expiresAt);

    yield* Effect.tryPromise({
      try: () =>
        enqueueEmail({
          to: email,
          template: "otp",
          variables: { otp, expiresMinutes: String(env.OTP_EXPIRES_MINUTES) },
        }),
      catch: (e) => new Error(`Email queue failed: ${e}`)
    }).pipe(Effect.catchAll(() => Effect.succeed(null))); // Fire and forget
  });

export const verifyOtpLoginEffect = (email: string, otp: string, targetExamIds: readonly string[] = []) =>
  Effect.gen(function* () {
    yield* checkLockout(email);

    const otpRows = yield* Repo.getActiveOtps(email);

    let validOtp: typeof otpRows[0] | null = null;
    for (const row of otpRows) {
      const isValid = yield* Effect.tryPromise({
        try: () => bcrypt.compare(otp, row.codeHash),
        catch: (e) => new Error(`Compare failed: ${e}`)
      });
      if (isValid && new Date(row.expiresAt) > new Date()) {
        validOtp = row;
        break;
      }
    }

    if (!validOtp) {
      const attempts = yield* incrementLockout(email);
      const remaining = LOCKOUT_MAX_ATTEMPTS - attempts;
      if (remaining <= 0) {
        return yield* Effect.fail(
          new AccountLockedError({ message: "Too many failed attempts. Account locked.", retryAfter: 900 })
        );
      }
      return yield* Effect.fail(
        new InvalidOtpError({ message: `Invalid or expired OTP. ${remaining} attempt(s) remaining.` })
      );
    }

    yield* Repo.consumeOtp(validOtp.id);
    yield* delCache(getLockoutKey(email));

    const user = yield* Repo.syncUserTx(email, env.ADMIN_MAIL, { targetExamIds });

    if (user.role === "admin" || (user.role as string) === "ADMIN") {
      return {
        requires2FA: true,
        userId: user.id,
        totpEnabled: (user as any).totpEnabled ?? false,
      } as any;
    }

    const token = yield* signSession({
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
      onboardingCompleted: (user as any).onboardingCompleted,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        onboardingCompleted: (user as any).onboardingCompleted,
      },
    } as AuthResponse;
  });

export const verify2faLoginEffect = (userId: string, code: string) =>
  Effect.gen(function* () {
    const fullUser = yield* Effect.tryPromise(() => {
      const { db } = require("@/src/common/db");
      return db`SELECT email, role, onboarding_completed as "onboardingCompleted", totp_secret as "totpSecret", totp_enabled as "totpEnabled" FROM users WHERE id = ${userId}::UUID LIMIT 1` as Promise<any[]>;
    });

    if (!fullUser.length) {
      return yield* Effect.fail(new Error("User not found"));
    }

    const u = fullUser[0];

    if (u.totpEnabled) {
      const { verifyToken } = require("./twoFactorService.server");
      const isValid = verifyToken(code, u.totpSecret);
      if (!isValid) {
        return yield* Effect.fail(new InvalidOtpError({ message: "Invalid 2FA code" }));
      }
    } else {
      return yield* Effect.fail(new InvalidOtpError({ message: "2FA is not enabled for this user" }));
    }

    const token = yield* signSession({
      sub: userId,
      email: u.email,
      role: u.role as UserRole,
      onboardingCompleted: u.onboardingCompleted,
    });

    return {
      token,
      user: {
        id: userId,
        email: u.email,
        role: u.role,
        onboardingCompleted: u.onboardingCompleted,
      },
    } as AuthResponse;
  });

interface GoogleTokenPayload {
  email: string;
  email_verified: string;
  name: string;
  sub: string;
  picture?: string;
  aud: string;
  iss: string;
  exp: string;
}

export const loginWithGoogleEffect = (idToken: string, targetExamIds: readonly string[] = []) =>
  Effect.gen(function* () {
    const response = yield* Effect.tryPromise({
      try: () =>
        fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
          method: "GET",
          cache: "no-store",
        }),
      catch: (e) => new GoogleOAuthError({ message: "Failed to fetch Google token info", details: e })
    });

    if (!response.ok) {
      return yield* Effect.fail(new GoogleOAuthError({ message: "Invalid Google token" }));
    }

    const payload = (yield* Effect.tryPromise({
      try: () => response.json(),
      catch: (e) => new GoogleOAuthError({ message: "Invalid Google token payload", details: e })
    })) as GoogleTokenPayload;

    const validIssuer = payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com";
    if (payload.aud !== env.GOOGLE_CLIENT_ID || payload.email_verified !== "true" || !validIssuer) {
      return yield* Effect.fail(new GoogleOAuthError({ message: "Invalid Google token claims" }));
    }

    if (Number(payload.exp) * 1000 < Date.now()) {
      return yield* Effect.fail(new GoogleOAuthError({ message: "Google token has expired" }));
    }

    const user = yield* Repo.syncUserTx(payload.email.toLowerCase(), env.ADMIN_MAIL, {
      fullName: payload.name ?? null,
      googleSub: payload.sub ?? null,
      profilePictureUrl: payload.picture ?? null,
      targetExamIds: targetExamIds as string[],
    });

    const token = yield* signSession({
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
      onboardingCompleted: user.onboardingCompleted,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted,
      },
    } as AuthResponse;
  });
