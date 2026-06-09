import { Schema as S } from "@effect/schema";
import { Redacted, Either } from "effect";

export const EnvSchema = S.Struct({
  // App
  APP_BASE_URL: S.optionalWith(S.String, { default: () => "http://localhost:3001" }),
  WEB_BASE_URL: S.optionalWith(S.String, { default: () => "http://localhost:3000" }),
  NODE_ENV: S.optionalWith(S.Literal("development", "production", "test"), { default: () => "development" }),
  LOG_LEVEL: S.optionalWith(S.Literal("trace", "debug", "info", "warn", "error", "fatal"), { default: () => "info" }),

  // Database
  DATABASE_URL: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("postgresql://qubra:qubra_secret@localhost:5432/qubra") }),

  // JWT
  JWT_SECRET: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("change-me-change-me-change-me-change-me") }),
  JWT_EXPIRES_IN: S.optionalWith(S.String, { default: () => "15m" }),
  REFRESH_TOKEN_EXPIRES_DAYS: S.optionalWith(S.NumberFromString, { default: () => 7 }),

  // Admin
  ADMIN_USERNAME: S.optionalWith(S.String, { default: () => "qubra@admin" }),
  ADMIN_PASSWORD_HASH: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("$2a$12$placeholder-hash-that-never-matches") }),
  ADMIN_MAIL: S.optionalWith(S.String, { default: () => "prod.qubra@gmail.com" }),

  // SMTP
  SMTP_HOST: S.optionalWith(S.String, { default: () => "smtp.gmail.com" }),
  SMTP_PORT: S.optionalWith(S.NumberFromString, { default: () => 587 }),
  SMTP_USER: S.optionalWith(S.String, { default: () => "smtp-user" }),
  SMTP_PASS: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("smtp-pass") }),
  SMTP_FROM: S.optionalWith(S.String, { default: () => "Qubra <noreply@qubra.app>" }),

  // OTP
  OTP_EXPIRES_MINUTES: S.optionalWith(S.NumberFromString, { default: () => 10 }),

  // Google OAuth
  GOOGLE_CLIENT_ID: S.optionalWith(S.String, { default: () => "google-client-id" }),
  GOOGLE_CLIENT_SECRET: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("google-client-secret") }),

  // Cloudinary / R2
  CLOUDINARY_CLOUD_NAME: S.optionalWith(S.String, { default: () => "demo" }),
  CLOUDINARY_API_KEY: S.optionalWith(S.String, { default: () => "cloudinary-key" }),
  CLOUDINARY_API_SECRET: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("cloudinary-secret") }),
  CLOUDINARY_DELIVERY_BASE_URL: S.optionalWith(S.String, { default: () => "https://res.cloudinary.com/demo" }),

  // Redis
  REDIS_URL: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("redis://localhost:6380") }),

  // RabbitMQ
  RABBITMQ_URL: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("amqp://qubra:qubra_secret@localhost:5672") }),

  // Razorpay
  RAZORPAY_KEY_ID: S.optionalWith(S.String, { default: () => "" }),
  RAZORPAY_KEY_SECRET: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("") }),
  RAZORPAY_WEBHOOK_SECRET: S.optionalWith(S.Redacted(S.String), { default: () => Redacted.make("") }),

  // Business logic constants
  CREATOR_REVENUE_SPLIT_BPS: S.optionalWith(S.NumberFromString, { default: () => 7000 }),
  PLATFORM_REVENUE_SPLIT_BPS: S.optionalWith(S.NumberFromString, { default: () => 3000 }),
  ONBOARDING_WALLET_BONUS_PAISE: S.optionalWith(S.NumberFromString, { default: () => 50000 }),
  STREAK_DAILY_REWARD_PAISE: S.optionalWith(S.NumberFromString, { default: () => 1000 }),
  REFERRAL_REWARD_PAISE: S.optionalWith(S.NumberFromString, { default: () => 10000 }),
  WEEKLY_REWARD_TOP_N: S.optionalWith(S.NumberFromString, { default: () => 10 }),
  WEEKLY_REWARD_1ST_PAISE: S.optionalWith(S.NumberFromString, { default: () => 100000 }),
  WEEKLY_REWARD_2ND_PAISE: S.optionalWith(S.NumberFromString, { default: () => 50000 }),
  WEEKLY_REWARD_3RD_PAISE: S.optionalWith(S.NumberFromString, { default: () => 25000 }),
  MATERIAL_ACCESS_TOKEN_TTL_MINUTES: S.optionalWith(S.NumberFromString, { default: () => 15 }),
});

const parseEnv = () => {
  const result = S.decodeUnknownEither(EnvSchema)(process.env);
  if (Either.isLeft(result)) {
    console.error("❌ Invalid environment configuration:");
    console.error(result.left.message);
    throw new Error("Invalid environment configuration. Check your .env file.");
  }
  return result.right;
};

export const env = parseEnv();

// ─── Production Safety Guard ───────────────────────────────────────────────────
if (process.env['NODE_ENV'] === 'production' && process.env['ENFORCE_STRICT_ENV'] === 'true') {
  const INSECURE_DEFAULTS = new Set([
    'change-me-change-me-change-me-change-me',
    'google-client-id',
    'google-client-secret',
    'cloudinary-key',
    'cloudinary-secret',
  ]);

  const criticalValues = [
    Redacted.value(env.JWT_SECRET),
    env.GOOGLE_CLIENT_ID,
    Redacted.value(env.GOOGLE_CLIENT_SECRET),
    env.CLOUDINARY_API_KEY,
    Redacted.value(env.CLOUDINARY_API_SECRET),
    env.RAZORPAY_KEY_ID,
    Redacted.value(env.RAZORPAY_KEY_SECRET),
    Redacted.value(env.RAZORPAY_WEBHOOK_SECRET),
  ];

  if (criticalValues.some((v) => INSECURE_DEFAULTS.has(v) || v.length === 0)) {
    throw new Error(
      '🚨 FATAL: Production environment contains insecure default values. Check ENFORCE_STRICT_ENV=true configuration.'
    );
  }
}
