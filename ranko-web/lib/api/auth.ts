import { z } from "zod";
import { fetchApi } from "./client";
import {
  LoginRequestSchema,
  LoginResponseSchema,
  VerifyOtpRequestSchema,
  AuthSuccessResponseSchema,
  MeResponseSchema,
  User,
} from "../schemas/auth";

export const authApi = {
  loginWithEmail: async (email: string) => {
    return fetchApi(
      "/api/auth/login",
      LoginResponseSchema,
      {
        method: "POST",
        body: JSON.stringify({ email }),
      }
    );
  },

  verifyOtp: async (email: string, otp: string) => {
    return fetchApi(
      "/api/auth/verify-otp",
      AuthSuccessResponseSchema,
      {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      }
    );
  },

  getMe: async (): Promise<User> => {
    const response = await fetchApi("/api/auth/me", MeResponseSchema, {
      method: "GET",
    });
    return response.user;
  },

  logout: async () => {
    return fetchApi("/api/auth/logout", z.object({ success: z.boolean() }), {
      method: "POST",
    });
  },

  // Added Google OAuth login redirection for completeness
  getGoogleAuthUrl: () => {
    // Assuming backend handles the redirect, we return the URL or initiate redirect directly
    return "/api/auth/google";
  },
};
