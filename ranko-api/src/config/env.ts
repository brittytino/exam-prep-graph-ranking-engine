import { z } from "zod";

const envSchema = z.object({
  APP_BASE_URL: z.string().url().default("http://localhost:3001"),
  WEB_BASE_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).default("postgresql://ranko:ranko_secret@localhost:5432/ranko"),
  JWT_SECRET: z.string().min(32).default("change-me-change-me-change-me-change-me"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  // Admin credentials (no DB row required — validated against env)
  ADMIN_USERNAME: z.string().min(1).default("ranko@admin"),
  ADMIN_PASSWORD_HASH: z.string().min(1).default("$2a$12$placeholder-hash-that-never-matches"),
  ADMIN_MAIL: z.string().email().default("prod.ranko@gmail.com"),
  SMTP_HOST: z.string().min(1).default("smtp.example.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().min(1).default("smtp-user"),
  SMTP_PASS: z.string().min(1).default("smtp-pass"),
  SMTP_FROM: z.string().min(3).default("Ranko <noreply@ranko.app>"),
  OTP_EXPIRES_MINUTES: z.coerce.number().int().positive().default(10),
  GOOGLE_CLIENT_ID: z.string().min(1).default("google-client-id"),
  GOOGLE_CLIENT_SECRET: z.string().min(1).default("google-client-secret"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).default("demo"),
  CLOUDINARY_API_KEY: z.string().min(1).default("cloudinary-key"),
  CLOUDINARY_API_SECRET: z.string().min(1).default("cloudinary-secret"),
  CLOUDINARY_DELIVERY_BASE_URL: z.string().min(1).default("https://res.cloudinary.com/demo"),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  RABBITMQ_URL: z.string().url().default("amqp://guest:guest@localhost:5672"),
  // Payments can be disabled in local/dev; keep these optional by accepting empty values.
  RAZORPAY_KEY_ID: z.string().default(""),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default(""),
  CREATOR_REVENUE_SPLIT_BPS: z.coerce.number().int().positive().max(10000).default(7000),
  PLATFORM_REVENUE_SPLIT_BPS: z.coerce.number().int().positive().max(10000).default(3000)
});

const parsedEnv = envSchema.parse(process.env);

const shouldEnforceStrictEnvValidation = process.env.ENFORCE_STRICT_ENV === "true";

if (process.env.NODE_ENV === "production" && shouldEnforceStrictEnvValidation) {
  const invalidProductionValues = new Set([
    "postgresql://ranko:ranko_secret@localhost:5432/ranko",
    "change-me-change-me-change-me-change-me",
    "google-client-id",
    "google-client-secret",
    "cloudinary-key",
    "cloudinary-secret",
    "rzp_test_key",
    "rzp_test_secret",
    "rzp_test_webhook"
  ]);

  const criticalValues = [
    parsedEnv.DATABASE_URL,
    parsedEnv.JWT_SECRET,
    parsedEnv.GOOGLE_CLIENT_ID,
    parsedEnv.GOOGLE_CLIENT_SECRET,
    parsedEnv.CLOUDINARY_API_KEY,
    parsedEnv.CLOUDINARY_API_SECRET,
    parsedEnv.RAZORPAY_KEY_ID,
    parsedEnv.RAZORPAY_KEY_SECRET,
    parsedEnv.RAZORPAY_WEBHOOK_SECRET
  ];

  if (criticalValues.some((value) => invalidProductionValues.has(value))) {
    throw new Error("Invalid production environment configuration");
  }
}

export const env = parsedEnv;
