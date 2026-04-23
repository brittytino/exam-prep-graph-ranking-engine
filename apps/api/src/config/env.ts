import { z } from "zod";

const envSchema = z.object({
  APP_BASE_URL: z.string().url().default("http://localhost:3001"),
  SUPABASE_URL: z.string().url().default("https://example.supabase.co"),
  SUPABASE_ANON_KEY: z.string().min(1).default("dev-anon-key"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).default("dev-service-role-key"),
  JWT_SECRET: z.string().min(32).default("change-me-change-me-change-me-change-me"),
  JWT_EXPIRES_IN: z.string().default("7d"),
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
  CLOUDINARY_DELIVERY_BASE_URL: z.string().url().default("https://res.cloudinary.com/demo"),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  ELASTICSEARCH_NODE: z.string().url().default("http://localhost:9200"),
  ELASTICSEARCH_API_KEY: z.string().optional(),
  RABBITMQ_URL: z.string().url().default("amqp://guest:guest@localhost:5672"),
  RAZORPAY_KEY_ID: z.string().min(1).default("rzp_test_key"),
  RAZORPAY_KEY_SECRET: z.string().min(1).default("rzp_test_secret"),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1).default("rzp_test_webhook"),
  CREATOR_REVENUE_SPLIT_BPS: z.coerce.number().int().positive().max(10000).default(7000),
  PLATFORM_REVENUE_SPLIT_BPS: z.coerce.number().int().positive().max(10000).default(3000)
});

const parsedEnv = envSchema.parse(process.env);

const shouldEnforceStrictEnvValidation = process.env.ENFORCE_STRICT_ENV === "true";

if (process.env.NODE_ENV === "production" && shouldEnforceStrictEnvValidation) {
  const invalidProductionValues = new Set([
    "https://example.supabase.co",
    "dev-anon-key",
    "dev-service-role-key",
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
    parsedEnv.SUPABASE_URL,
    parsedEnv.SUPABASE_ANON_KEY,
    parsedEnv.SUPABASE_SERVICE_ROLE_KEY,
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
