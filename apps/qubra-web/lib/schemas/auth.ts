import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().nullable().optional(),
  profilePictureUrl: z.string().nullable().optional(),
  phoneNumber: z.string().nullable().optional(),
  role: z.enum(["user", "creator", "admin"]),
  isEmailVerified: z.boolean(),
  onboardingStep: z.number(),
  createdAt: z.string(),
});

export type User = z.infer<typeof UserSchema>;

export const LoginRequestSchema = z.object({
  email: z.string().email(),
});

export const LoginResponseSchema = z.object({
  message: z.string(),
  success: z.boolean(),
});

export const VerifyOtpRequestSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export const AuthSuccessResponseSchema = z.object({
  user: UserSchema,
});

export const MeResponseSchema = z.object({
  user: UserSchema,
});
