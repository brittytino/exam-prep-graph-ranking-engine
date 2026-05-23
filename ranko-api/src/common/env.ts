import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("3001"),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  RABBITMQ_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("7d"),
  ADMIN_USERNAME: z.string(),
  ADMIN_PASSWORD_HASH: z.string(),
  ADMIN_MAIL: z.string().email(),
  APP_BASE_URL: z.string().url(),
  WEB_BASE_URL: z.string().url(),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  if (process.env["SKIP_ENV_VALIDATION"] === "1" || process.env["SKIP_ENV_VALIDATION"] === "true") {
    console.warn("⚠️ Skipping environment validation due to SKIP_ENV_VALIDATION flag");
  } else {
    console.error("❌ Invalid environment variables:", JSON.stringify(parsed.error.format(), null, 2));
    process.exit(1);
  }
}

export const env = parsed.success ? parsed.data : (process.env as any);
