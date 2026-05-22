import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import {
  AuthSuccessResponseSchema,
  LoginResponseSchema,
  LogoutResponseSchema,
  MeResponseSchema,
} from "./authSchema";

export const authService = {
  loginWithEmail: (email: string) =>
    request("/api/auth/login", LoginResponseSchema, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (email: string, otp: string) =>
    request("/api/auth/verify-otp", AuthSuccessResponseSchema, {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    }),

  getMe: () =>
    request("/api/auth/me", MeResponseSchema, {
      method: "GET",
    }).pipe(Effect.map((res) => res.user)),

  logout: () =>
    request("/api/auth/logout", LogoutResponseSchema, {
      method: "POST",
    }),
};
