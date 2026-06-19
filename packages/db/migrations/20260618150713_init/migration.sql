CREATE EXTENSION IF NOT EXISTS vector;

-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('student', 'creator', 'admin');

-- CreateEnum
CREATE TYPE "material_kind" AS ENUM ('pdf', 'note', 'video', 'concept');

-- CreateEnum
CREATE TYPE "language_mode" AS ENUM ('ta', 'en', 'bilingual');

-- CreateEnum
CREATE TYPE "creator_status" AS ENUM ('pending', 'verified', 'rejected', 'suspended');

-- CreateEnum
CREATE TYPE "content_status" AS ENUM ('draft', 'review', 'published', 'rejected', 'archived');

-- CreateEnum
CREATE TYPE "difficulty_level" AS ENUM ('easy', 'medium', 'hard');

-- CreateEnum
CREATE TYPE "session_mode" AS ENUM ('daily', 'practice', 'mock');

-- CreateEnum
CREATE TYPE "payment_status" AS ENUM ('created', 'paid', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "purchase_status" AS ENUM ('paid', 'cancelled', 'refunded');

-- CreateEnum
CREATE TYPE "subscription_status" AS ENUM ('active', 'expired', 'cancelled');

-- CreateEnum
CREATE TYPE "withdrawal_status" AS ENUM ('requested', 'approved', 'processing', 'paid', 'rejected');

-- CreateEnum
CREATE TYPE "test_session_status" AS ENUM ('active', 'submitted', 'expired', 'abandoned', 'terminated');

-- CreateEnum
CREATE TYPE "wallet_tx_type" AS ENUM ('onboarding_bonus', 'purchase', 'top_up', 'reward', 'streak_reward', 'leaderboard_reward', 'referral_reward', 'refund', 'creator_earning', 'payout', 'admin_grant', 'adjustment');

-- CreateEnum
CREATE TYPE "referral_status" AS ENUM ('pending', 'credited', 'rejected');

-- CreateEnum
CREATE TYPE "recommendation_type" AS ENUM ('material', 'test', 'revision', 'weak_topic');

-- CreateEnum
CREATE TYPE "viewer_session_status" AS ENUM ('active', 'expired', 'terminated', 'suspicious');

-- CreateEnum
CREATE TYPE "piracy_event_type" AS ENUM ('screenshot_attempt', 'recording_detected', 'devtools_open', 'tamper_detected', 'iframe_embed', 'automation_detected', 'url_share_attempt', 'concurrent_limit_exceeded', 'session_replay_attempt');

-- CreateEnum
CREATE TYPE "piracy_severity" AS ENUM ('low', 'medium', 'high', 'critical');

-- CreateEnum
CREATE TYPE "ledger_account_type" AS ENUM ('asset', 'liability', 'equity', 'revenue', 'expense');

-- CreateEnum
CREATE TYPE "QubitTxType" AS ENUM ('EARN', 'SPEND', 'CONVERT', 'EXPIRE');

-- CreateEnum
CREATE TYPE "QubitReason" AS ENUM ('DAILY_LOGIN', 'FLASH_COMPLETE', 'FLASH_PERFECT', 'STREAK_BONUS_7D', 'STREAK_BONUS_30D', 'STREAK_SHIELD_BONUS', 'TEST_COMPLETE', 'TEST_TOPRANKER', 'BATTLE_WIN', 'BATTLE_PARTICIPATE', 'COMMUNITY_ANSWER', 'COMMUNITY_UPVOTE', 'REFERRAL_DIRECT', 'REFERRAL_INDIRECT', 'QUESTION_USAGE', 'ADMIN_CREDIT', 'MOCK_TEST_PURCHASE', 'MATERIAL_PURCHASE', 'STREAK_SHIELD_PURCHASE', 'DOUBT_SESSION', 'INR_CONVERT');

-- CreateEnum
CREATE TYPE "MockTestType" AS ENUM ('DIAGNOSTIC', 'STANDARD', 'FULL', 'PREMIUM', 'EXAM_WAR');

-- CreateEnum
CREATE TYPE "MockPayMethod" AS ENUM ('QUBITS', 'INR', 'FREE', 'EARNED');

-- CreateEnum
CREATE TYPE "PodRole" AS ENUM ('ADMIN', 'MEMBER');

-- CreateEnum
CREATE TYPE "PodActivityType" AS ENUM ('FLASH_COMPLETED', 'FLASH_PERFECT', 'TEST_DONE', 'TEST_TOPRANKER', 'STREAK_MILESTONE', 'JOINED');

-- CreateEnum
CREATE TYPE "DoubtStatus" AS ENUM ('OPEN', 'ANSWERED', 'CLOSED');

-- CreateEnum
CREATE TYPE "BattleStatus" AS ENUM ('PENDING', 'ACTIVE', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "PlanTask" AS ENUM ('STUDY', 'REVISE', 'TEST', 'REST', 'CURRENT_AFFAIRS', 'FLASH_CHALLENGE');

-- CreateEnum
CREATE TYPE "AIProvider" AS ENUM ('GEMINI_FLASH', 'GEMINI_PRO', 'OPENROUTER', 'ANTHROPIC', 'GOOGLE_VISION');

-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('EXAM_DATE', 'HALL_TICKET', 'RESULT', 'INTERVIEW', 'ANSWER_KEY', 'GENERAL');

-- CreateEnum
CREATE TYPE "QuestionSourceType" AS ENUM ('MANUAL', 'EXCEL_UPLOAD', 'OCR_UPLOAD', 'AI_GENERATED', 'VIDEO_EXTRACTED');

-- CreateEnum
CREATE TYPE "BatchStatus" AS ENUM ('PROCESSING', 'REVIEW', 'APPROVED', 'PARTIAL', 'FAILED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "full_name" TEXT,
    "username" TEXT,
    "phone" TEXT,
    "whatsapp_opt_in" BOOLEAN NOT NULL DEFAULT false,
    "role" "user_role" NOT NULL DEFAULT 'student',
    "google_sub" TEXT,
    "profile_picture_url" TEXT,
    "locale" TEXT DEFAULT 'ta-IN',
    "daily_goal_minutes" INTEGER NOT NULL DEFAULT 60,
    "onboarding_completed" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_suspended" BOOLEAN NOT NULL DEFAULT false,
    "suspended_at" TIMESTAMPTZ,
    "suspended_by" UUID,
    "district" TEXT,
    "burnout_score" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "test_readiness" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "totp_secret" TEXT,
    "totp_enabled" BOOLEAN NOT NULL DEFAULT false,
    "backup_codes" TEXT[],
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "category" TEXT,
    "examDate" DATE,
    "qubitBalance" INTEGER NOT NULL DEFAULT 0,
    "hasTakenDiagnostic" BOOLEAN NOT NULL DEFAULT false,
    "preferredLang" TEXT NOT NULL DEFAULT 'ta',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_otps" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "consumed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_otps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exams" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "name_ta" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "exam_date" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "exams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name_ta" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topics" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "subject_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name_ta" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_target_exams" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_target_exams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materials" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "topic_id" UUID NOT NULL,
    "creator_id" UUID,
    "title_ta" TEXT NOT NULL,
    "title_en" TEXT,
    "summary_ta" TEXT,
    "summary_en" TEXT,
    "kind" "material_kind" NOT NULL,
    "language_mode" "language_mode" NOT NULL,
    "cloudinary_public_id" TEXT NOT NULL,
    "is_premium" BOOLEAN NOT NULL DEFAULT false,
    "price_paise" INTEGER NOT NULL DEFAULT 0,
    "preview_pages" INTEGER NOT NULL DEFAULT 3,
    "total_pages" INTEGER,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "published_at" TIMESTAMPTZ,
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_access_tokens" (
    "token" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_access_tokens_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "material_reading_progress" (
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "last_page_read" INTEGER NOT NULL DEFAULT 1,
    "total_pages" INTEGER,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "material_reading_progress_pkey" PRIMARY KEY ("user_id","material_id")
);

-- CreateTable
CREATE TABLE "material_bookmarks" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_ratings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "review" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_access_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "signed_url_expires_at" TIMESTAMPTZ,
    "watermark_text" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_access_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "topic_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "difficulty" "difficulty_level" NOT NULL,
    "language_mode" "language_mode" NOT NULL,
    "question_ta" TEXT NOT NULL,
    "question_en" TEXT,
    "options_ta" TEXT[],
    "options_en" TEXT[],
    "answer_index" INTEGER NOT NULL,
    "explanation_ta" TEXT,
    "explanation_en" TEXT,
    "marks" DECIMAL(6,2) NOT NULL DEFAULT 1,
    "negative_marks" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "is_pyq" BOOLEAN NOT NULL DEFAULT false,
    "pyq_year" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_disputed" BOOLEAN NOT NULL DEFAULT false,
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "mode" "session_mode" NOT NULL,
    "language" "language_mode" NOT NULL,
    "total_questions" INTEGER NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 10,
    "server_deadline" TIMESTAMPTZ,
    "tab_fingerprint" TEXT,
    "ip_address" TEXT,
    "status" "test_session_status" NOT NULL DEFAULT 'active',
    "warning_count" INTEGER NOT NULL DEFAULT 0,
    "config_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ,

    CONSTRAINT "test_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_session_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_session_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "score" DECIMAL(8,2) NOT NULL,
    "max_score" DECIMAL(8,2) NOT NULL,
    "attempted_count" INTEGER NOT NULL,
    "correct_count" INTEGER NOT NULL,
    "wrong_count" INTEGER NOT NULL,
    "elapsed_seconds" INTEGER NOT NULL,
    "accuracy" DECIMAL(5,2) NOT NULL,
    "percentile" DECIMAL(5,2),
    "rank_at_submit" INTEGER,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_attempt_answers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "attempt_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "selected_index" INTEGER,
    "correct_index" INTEGER NOT NULL,
    "is_correct" BOOLEAN NOT NULL,
    "marks_awarded" DECIMAL(6,2) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_attempt_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_topic_stats" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "accuracy" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "user_topic_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_streaks" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "current_streak" INTEGER NOT NULL DEFAULT 0,
    "best_streak" INTEGER NOT NULL DEFAULT 0,
    "last_active_date" DATE,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "shields_remaining" INTEGER NOT NULL DEFAULT 1,
    "last_shield_reset" TIMESTAMPTZ,
    "shield_used_at" TIMESTAMPTZ,

    CONSTRAINT "user_streaks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "streak_rewards" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "reward_date" DATE NOT NULL,
    "streak_days" INTEGER NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "streak_rewards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "session_date" DATE NOT NULL,
    "test_session_id" UUID,
    "concept_material_id" UUID,
    "streak_after_session" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leaderboard_profiles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "display_name" TEXT,
    "avatar_url" TEXT,
    "district" TEXT,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "daily_score" INTEGER NOT NULL DEFAULT 0,
    "weekly_score" INTEGER NOT NULL DEFAULT 0,
    "monthly_score" INTEGER NOT NULL DEFAULT 0,
    "all_time_score" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "leaderboard_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leaderboard_snapshots" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID NOT NULL,
    "week_start" DATE NOT NULL,
    "week_end" DATE NOT NULL,
    "top_users_json" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leaderboard_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "user_id" UUID NOT NULL,
    "balance_paise" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "wallet_transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "balance_after_paise" INTEGER NOT NULL,
    "type" "wallet_tx_type" NOT NULL,
    "reference_id" UUID,
    "reference_type" TEXT,
    "idempotency_key" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_plans" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID,
    "code" TEXT NOT NULL,
    "title_ta" TEXT NOT NULL,
    "title_en" TEXT NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "duration_days" INTEGER NOT NULL,
    "is_trial" BOOLEAN NOT NULL DEFAULT false,
    "trial_days" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "pricing_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_order_id" TEXT NOT NULL,
    "provider_payment_id" TEXT,
    "item_type" TEXT NOT NULL,
    "item_id" UUID NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "payment_status" NOT NULL DEFAULT 'created',
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "paid_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "item_type" TEXT NOT NULL,
    "item_id" UUID NOT NULL,
    "transaction_id" UUID NOT NULL,
    "status" "purchase_status" NOT NULL DEFAULT 'paid',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "transaction_id" UUID NOT NULL,
    "status" "subscription_status" NOT NULL,
    "starts_at" TIMESTAMPTZ NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "trial_ends_at" TIMESTAMPTZ,
    "cancelled_at" TIMESTAMPTZ,
    "grace_period_ends_at" TIMESTAMPTZ,
    "auto_renew" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creators" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "status" "creator_status" NOT NULL DEFAULT 'pending',
    "bio" TEXT,
    "pan_number" TEXT,
    "bank_account_encrypted" TEXT,
    "ifsc" TEXT,
    "withdrawal_minimum_paise" INTEGER NOT NULL DEFAULT 50000,
    "tier" TEXT NOT NULL DEFAULT 'verified',
    "verified_at" TIMESTAMPTZ,
    "verified_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "creators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creator_kyc_documents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "creator_id" UUID NOT NULL,
    "doc_type" TEXT NOT NULL,
    "cloudinary_public_id" TEXT NOT NULL,
    "verification_status" TEXT NOT NULL DEFAULT 'pending',
    "reviewed_by" UUID,
    "review_notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creator_kyc_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creator_submissions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "creator_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "title_ta" TEXT NOT NULL,
    "title_en" TEXT,
    "kind" "material_kind" NOT NULL,
    "cloudinary_public_id" TEXT NOT NULL,
    "file_hash" TEXT,
    "language_mode" "language_mode" NOT NULL,
    "price_paise" INTEGER NOT NULL DEFAULT 0,
    "is_premium" BOOLEAN NOT NULL DEFAULT false,
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "status" "content_status" NOT NULL DEFAULT 'review',
    "review_notes" TEXT,
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMPTZ,
    "published_material_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "creator_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creator_earnings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "creator_user_id" UUID NOT NULL,
    "purchase_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "gross_amount_paise" INTEGER NOT NULL,
    "creator_amount_paise" INTEGER NOT NULL,
    "platform_amount_paise" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'credited',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creator_earnings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creator_withdrawals" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "creator_user_id" UUID NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "status" "withdrawal_status" NOT NULL DEFAULT 'requested',
    "razorpay_payout_id" TEXT,
    "notes" TEXT,
    "processed_by" UUID,
    "processed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "creator_withdrawals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "action_url" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "user_id" UUID NOT NULL,
    "email_enabled" BOOLEAN NOT NULL DEFAULT true,
    "push_enabled" BOOLEAN NOT NULL DEFAULT true,
    "streak_reminders" BOOLEAN NOT NULL DEFAULT true,
    "test_reminders" BOOLEAN NOT NULL DEFAULT true,
    "wallet_alerts" BOOLEAN NOT NULL DEFAULT true,
    "marketing_emails" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "notification_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "channel" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "payload_json" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'queued',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referral_codes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "referral_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referrals" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "referrer_id" UUID NOT NULL,
    "referee_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "status" "referral_status" NOT NULL DEFAULT 'pending',
    "credited_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_progress" (
    "user_id" UUID NOT NULL,
    "step_completed" INTEGER NOT NULL DEFAULT 0,
    "step_1_data" JSONB,
    "step_2_data" JSONB,
    "step_3_data" JSONB,
    "step_4_data" JSONB,
    "completed_at" TIMESTAMPTZ,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "onboarding_progress_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "admin_audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "admin_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "target_type" TEXT,
    "target_id" UUID,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "previous_hash" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feature_flags" (
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "rollout_percentage" INTEGER NOT NULL DEFAULT 0,
    "target_segment" JSONB,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "feature_flags_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "integrity_violations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "session_id" UUID,
    "material_id" UUID,
    "violation_type" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'low',
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "integrity_violations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "event_type" TEXT NOT NULL,
    "entity_type" TEXT,
    "entity_id" UUID,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_devices" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "last_seen_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viewer_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "session_token" TEXT NOT NULL,
    "device_fingerprint" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "watermark_payload" JSONB NOT NULL DEFAULT '{}',
    "status" "viewer_session_status" NOT NULL DEFAULT 'active',
    "piracy_risk_score" INTEGER NOT NULL DEFAULT 0,
    "pages_viewed" INTEGER NOT NULL DEFAULT 0,
    "last_heartbeat_at" TIMESTAMPTZ,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "terminated_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "viewer_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_piracy_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "material_id" UUID NOT NULL,
    "event_type" "piracy_event_type" NOT NULL,
    "severity" "piracy_severity" NOT NULL DEFAULT 'low',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "ip_address" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_piracy_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forensic_audit_log" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" UUID,
    "user_id" UUID,
    "material_id" UUID,
    "action" TEXT NOT NULL,
    "watermark_snapshot" JSONB NOT NULL DEFAULT '{}',
    "ip_address" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forensic_audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_access_policies" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "material_id" UUID NOT NULL,
    "max_concurrent_views" INTEGER NOT NULL DEFAULT 2,
    "session_ttl_minutes" INTEGER NOT NULL DEFAULT 120,
    "app_only_access" BOOLEAN NOT NULL DEFAULT false,
    "screenshot_blocking" BOOLEAN NOT NULL DEFAULT true,
    "watermark_enabled" BOOLEAN NOT NULL DEFAULT true,
    "moire_enabled" BOOLEAN NOT NULL DEFAULT true,
    "security_level" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "content_access_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concept_mastery" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "mastery_score" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "confidence" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "decay_factor" DECIMAL(5,2) NOT NULL DEFAULT 1,
    "last_tested_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "concept_mastery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "type" "recommendation_type" NOT NULL,
    "target_id" UUID NOT NULL,
    "priority_score" INTEGER NOT NULL DEFAULT 0,
    "reason" TEXT,
    "is_dismissed" BOOLEAN NOT NULL DEFAULT false,
    "expires_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "revision_queue" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "interval_days" INTEGER NOT NULL DEFAULT 1,
    "ease_factor" DECIMAL(5,2) NOT NULL DEFAULT 2.5,
    "next_review_at" DATE NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "revision_queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coupons" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "discount_percent" INTEGER NOT NULL,
    "max_discount" INTEGER,
    "usage_limit" INTEGER,
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_analytics_snapshots" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "interval" TEXT NOT NULL DEFAULT 'daily',
    "score" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "accuracy" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "time_spent_seconds" INTEGER NOT NULL DEFAULT 0,
    "weak_topics_json" JSONB NOT NULL DEFAULT '[]',
    "mastery_json" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_analytics_snapshots" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "date" DATE NOT NULL,
    "interval" TEXT NOT NULL DEFAULT 'daily',
    "active_users" INTEGER NOT NULL DEFAULT 0,
    "total_revenue" INTEGER NOT NULL DEFAULT 0,
    "new_creators" INTEGER NOT NULL DEFAULT 0,
    "tests_completed" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_analytics_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "newsletters" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "subject" TEXT NOT NULL,
    "content_html" TEXT NOT NULL,
    "audience" JSONB NOT NULL DEFAULT '{}',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "scheduled_at" TIMESTAMPTZ,
    "sent_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "newsletters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scheduled_reports" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "recurrence" TEXT NOT NULL,
    "admin_email" TEXT NOT NULL,
    "next_run_at" TIMESTAMPTZ NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "scheduled_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ledger_accounts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "type" "ledger_account_type" NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "ledger_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ledger_entries" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "transaction_id" UUID NOT NULL,
    "debit_account_id" UUID NOT NULL,
    "credit_account_id" UUID NOT NULL,
    "amount_paise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "description" TEXT,
    "metadata_json" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ledger_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QubitLedger" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "balance" INTEGER NOT NULL,
    "type" "QubitTxType" NOT NULL,
    "reason" "QubitReason" NOT NULL,
    "refId" TEXT,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QubitLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FlashChallenge" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "examId" UUID,
    "questions" JSONB NOT NULL,
    "opensAt" TIMESTAMP(3) NOT NULL,
    "closesAt" TIMESTAMP(3) NOT NULL,
    "totalAttempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FlashChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FlashChallengeAttempt" (
    "id" TEXT NOT NULL,
    "flashId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "answers" JSONB NOT NULL,
    "score" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "timeTakenMs" INTEGER NOT NULL,
    "qubitEarned" INTEGER NOT NULL DEFAULT 0,
    "isPerfect" BOOLEAN NOT NULL DEFAULT false,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FlashChallengeAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MockTestProduct" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleTa" TEXT,
    "examId" UUID NOT NULL,
    "type" "MockTestType" NOT NULL,
    "questionCount" INTEGER NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "priceQubits" INTEGER NOT NULL,
    "isFree" BOOLEAN NOT NULL DEFAULT false,
    "isDiagnostic" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MockTestProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MockTestAccess" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "productId" TEXT NOT NULL,
    "paymentMethod" "MockPayMethod" NOT NULL,
    "amountPaid" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MockTestAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyPod" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameTa" TEXT,
    "inviteCode" TEXT NOT NULL,
    "maxMembers" INTEGER NOT NULL DEFAULT 10,
    "examId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyPod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyPodMember" (
    "id" TEXT NOT NULL,
    "podId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "role" "PodRole" NOT NULL DEFAULT 'MEMBER',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyPodMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyPodActivity" (
    "id" TEXT NOT NULL,
    "podId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "type" "PodActivityType" NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyPodActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DoubtPost" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "questionId" UUID,
    "topicId" UUID,
    "subjectId" UUID,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "bodyTa" TEXT,
    "imageUrl" TEXT,
    "aiAnswer" TEXT,
    "aiConfidence" DOUBLE PRECISION,
    "status" "DoubtStatus" NOT NULL DEFAULT 'OPEN',
    "rewardQubits" INTEGER NOT NULL DEFAULT 15,
    "answerCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DoubtPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DoubtAnswer" (
    "id" TEXT NOT NULL,
    "doubtId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "isAccepted" BOOLEAN NOT NULL DEFAULT false,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DoubtAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DoubtVote" (
    "id" TEXT NOT NULL,
    "doubtId" TEXT,
    "answerId" TEXT,
    "userId" UUID NOT NULL,
    "value" INTEGER NOT NULL,

    CONSTRAINT "DoubtVote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BattleSession" (
    "id" TEXT NOT NULL,
    "challengerId" UUID NOT NULL,
    "opponentId" UUID NOT NULL,
    "examId" UUID NOT NULL,
    "status" "BattleStatus" NOT NULL DEFAULT 'PENDING',
    "questions" JSONB NOT NULL,
    "challengerScore" INTEGER NOT NULL DEFAULT 0,
    "opponentScore" INTEGER NOT NULL DEFAULT 0,
    "winnerId" UUID,
    "qubitReward" INTEGER NOT NULL DEFAULT 25,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BattleSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BattleAnswer" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "selected" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "answeredAt" INTEGER NOT NULL,

    CONSTRAINT "BattleAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyPlan" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "examId" UUID NOT NULL,
    "examDate" TIMESTAMP(3) NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUpdated" TIMESTAMP(3) NOT NULL,
    "dailyGoalMins" INTEGER NOT NULL DEFAULT 60,

    CONSTRAINT "StudyPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyPlanEntry" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "topicId" UUID,
    "subjectId" UUID,
    "taskType" "PlanTask" NOT NULL,
    "taskTitle" TEXT NOT NULL,
    "durationMins" INTEGER NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "rescheduled" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "StudyPlanEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIUsageLog" (
    "id" TEXT NOT NULL,
    "provider" "AIProvider" NOT NULL,
    "model" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "userId" UUID,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "latencyMs" INTEGER NOT NULL,
    "success" BOOLEAN NOT NULL,
    "errorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIUsageLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionEmbedding" (
    "id" TEXT NOT NULL,
    "questionId" UUID NOT NULL,
    "embedding" vector(768) NOT NULL,
    "textHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionEmbedding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TNPSCAlert" (
    "id" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleTa" TEXT,
    "summary" TEXT NOT NULL,
    "summaryTa" TEXT,
    "alertType" "AlertType" NOT NULL,
    "examIds" TEXT[],
    "notifiedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TNPSCAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DistrictCutoff" (
    "id" TEXT NOT NULL,
    "examId" UUID NOT NULL,
    "district" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "cutoffScore" DOUBLE PRECISION NOT NULL,
    "totalMarks" INTEGER NOT NULL,
    "postCount" INTEGER,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DistrictCutoff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VetriVeeran" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "examId" UUID NOT NULL,
    "examName" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "district" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "rank" INTEGER,
    "postName" TEXT,
    "hallTicketNum" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "testimonial" TEXT,
    "allowPublic" BOOLEAN NOT NULL DEFAULT true,
    "materialIds" TEXT[],
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VetriVeeran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Achievement" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleTa" TEXT,
    "description" TEXT NOT NULL,
    "iconEmoji" TEXT,
    "qubitReward" INTEGER NOT NULL DEFAULT 0,
    "isSecret" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAchievement" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "achievementId" TEXT NOT NULL,
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shareCardUrl" TEXT,

    CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionUploadBatch" (
    "id" TEXT NOT NULL,
    "creatorId" UUID NOT NULL,
    "sourceType" "QuestionSourceType" NOT NULL,
    "originalFile" TEXT,
    "status" "BatchStatus" NOT NULL,
    "totalExtracted" INTEGER NOT NULL DEFAULT 0,
    "totalApproved" INTEGER NOT NULL DEFAULT 0,
    "totalDuplicates" INTEGER NOT NULL DEFAULT 0,
    "totalRejected" INTEGER NOT NULL DEFAULT 0,
    "processingLog" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionUploadBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ParentLink" (
    "id" TEXT NOT NULL,
    "studentId" UUID NOT NULL,
    "phone" TEXT NOT NULL,
    "name" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "digestDay" TEXT NOT NULL DEFAULT 'SUNDAY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ParentLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "auth_otps_email_created_at_idx" ON "auth_otps"("email", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "exams_code_key" ON "exams"("code");

-- CreateIndex
CREATE INDEX "subjects_exam_id_idx" ON "subjects"("exam_id");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_exam_id_code_key" ON "subjects"("exam_id", "code");

-- CreateIndex
CREATE INDEX "topics_subject_id_idx" ON "topics"("subject_id");

-- CreateIndex
CREATE UNIQUE INDEX "topics_subject_id_code_key" ON "topics"("subject_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "user_target_exams_user_id_exam_id_key" ON "user_target_exams"("user_id", "exam_id");

-- CreateIndex
CREATE INDEX "materials_topic_id_idx" ON "materials"("topic_id");

-- CreateIndex
CREATE INDEX "materials_status_idx" ON "materials"("status");

-- CreateIndex
CREATE INDEX "materials_creator_id_idx" ON "materials"("creator_id");

-- CreateIndex
CREATE INDEX "material_access_tokens_expires_at_idx" ON "material_access_tokens"("expires_at");

-- CreateIndex
CREATE INDEX "material_reading_progress_user_id_updated_at_idx" ON "material_reading_progress"("user_id", "updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "material_bookmarks_user_id_material_id_key" ON "material_bookmarks"("user_id", "material_id");

-- CreateIndex
CREATE UNIQUE INDEX "material_ratings_user_id_material_id_key" ON "material_ratings"("user_id", "material_id");

-- CreateIndex
CREATE INDEX "material_access_logs_user_id_created_at_idx" ON "material_access_logs"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "material_access_logs_material_id_created_at_idx" ON "material_access_logs"("material_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "questions_exam_id_topic_id_idx" ON "questions"("exam_id", "topic_id");

-- CreateIndex
CREATE INDEX "questions_is_active_idx" ON "questions"("is_active");

-- CreateIndex
CREATE INDEX "test_sessions_user_id_exam_id_created_at_idx" ON "test_sessions"("user_id", "exam_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "test_sessions_user_id_status_idx" ON "test_sessions"("user_id", "status");

-- CreateIndex
CREATE INDEX "test_session_items_session_id_sort_order_idx" ON "test_session_items"("session_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "test_session_items_session_id_question_id_key" ON "test_session_items"("session_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "test_attempts_session_id_key" ON "test_attempts"("session_id");

-- CreateIndex
CREATE INDEX "test_attempts_user_id_exam_id_created_at_idx" ON "test_attempts"("user_id", "exam_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "test_attempt_answers_attempt_id_question_id_key" ON "test_attempt_answers"("attempt_id", "question_id");

-- CreateIndex
CREATE INDEX "user_topic_stats_user_id_exam_id_accuracy_idx" ON "user_topic_stats"("user_id", "exam_id", "accuracy");

-- CreateIndex
CREATE UNIQUE INDEX "user_topic_stats_user_id_exam_id_topic_id_key" ON "user_topic_stats"("user_id", "exam_id", "topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_streaks_user_id_key" ON "user_streaks"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "streak_rewards_user_id_reward_date_key" ON "streak_rewards"("user_id", "reward_date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_sessions_user_id_exam_id_session_date_key" ON "daily_sessions"("user_id", "exam_id", "session_date");

-- CreateIndex
CREATE INDEX "leaderboard_profiles_exam_id_is_visible_weekly_score_idx" ON "leaderboard_profiles"("exam_id", "is_visible", "weekly_score" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_profiles_exam_id_is_visible_monthly_score_idx" ON "leaderboard_profiles"("exam_id", "is_visible", "monthly_score" DESC);

-- CreateIndex
CREATE INDEX "leaderboard_profiles_exam_id_is_visible_daily_score_idx" ON "leaderboard_profiles"("exam_id", "is_visible", "daily_score" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "leaderboard_profiles_user_id_exam_id_key" ON "leaderboard_profiles"("user_id", "exam_id");

-- CreateIndex
CREATE INDEX "leaderboard_snapshots_exam_id_week_start_idx" ON "leaderboard_snapshots"("exam_id", "week_start" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "wallet_transactions_idempotency_key_key" ON "wallet_transactions"("idempotency_key");

-- CreateIndex
CREATE INDEX "wallet_transactions_user_id_created_at_idx" ON "wallet_transactions"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "wallet_transactions_idempotency_key_idx" ON "wallet_transactions"("idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "pricing_plans_code_key" ON "pricing_plans"("code");

-- CreateIndex
CREATE INDEX "transactions_user_id_status_created_at_idx" ON "transactions"("user_id", "status", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "transactions_provider_provider_order_id_key" ON "transactions"("provider", "provider_order_id");

-- CreateIndex
CREATE UNIQUE INDEX "purchases_user_id_item_type_item_id_status_key" ON "purchases"("user_id", "item_type", "item_id", "status");

-- CreateIndex
CREATE INDEX "subscriptions_user_id_status_expires_at_idx" ON "subscriptions"("user_id", "status", "expires_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "creators_user_id_key" ON "creators"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "creator_submissions_published_material_id_key" ON "creator_submissions"("published_material_id");

-- CreateIndex
CREATE INDEX "creator_submissions_status_created_at_idx" ON "creator_submissions"("status", "created_at");

-- CreateIndex
CREATE INDEX "creator_earnings_creator_user_id_created_at_idx" ON "creator_earnings"("creator_user_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "creator_earnings_creator_user_id_material_id_purchase_id_key" ON "creator_earnings"("creator_user_id", "material_id", "purchase_id");

-- CreateIndex
CREATE INDEX "creator_withdrawals_creator_user_id_status_created_at_idx" ON "creator_withdrawals"("creator_user_id", "status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_created_at_idx" ON "notifications"("user_id", "is_read", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "referral_codes_user_id_key" ON "referral_codes"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "referral_codes_code_key" ON "referral_codes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "referrals_referee_id_key" ON "referrals"("referee_id");

-- CreateIndex
CREATE INDEX "admin_audit_logs_admin_id_created_at_idx" ON "admin_audit_logs"("admin_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "admin_audit_logs_target_type_target_id_idx" ON "admin_audit_logs"("target_type", "target_id");

-- CreateIndex
CREATE INDEX "integrity_violations_user_id_created_at_idx" ON "integrity_violations"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "integrity_violations_violation_type_severity_created_at_idx" ON "integrity_violations"("violation_type", "severity", "created_at" DESC);

-- CreateIndex
CREATE INDEX "activity_logs_user_id_created_at_idx" ON "activity_logs"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "activity_logs_event_type_created_at_idx" ON "activity_logs"("event_type", "created_at" DESC);

-- CreateIndex
CREATE INDEX "activity_logs_entity_type_entity_id_idx" ON "activity_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "user_devices_user_id_last_seen_at_idx" ON "user_devices"("user_id", "last_seen_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "user_devices_user_id_fingerprint_key" ON "user_devices"("user_id", "fingerprint");

-- CreateIndex
CREATE UNIQUE INDEX "viewer_sessions_session_token_key" ON "viewer_sessions"("session_token");

-- CreateIndex
CREATE INDEX "viewer_sessions_user_id_material_id_created_at_idx" ON "viewer_sessions"("user_id", "material_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "viewer_sessions_status_expires_at_idx" ON "viewer_sessions"("status", "expires_at");

-- CreateIndex
CREATE INDEX "content_piracy_events_user_id_created_at_idx" ON "content_piracy_events"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "content_piracy_events_user_id_severity_created_at_idx" ON "content_piracy_events"("user_id", "severity", "created_at" DESC);

-- CreateIndex
CREATE INDEX "content_piracy_events_session_id_event_type_idx" ON "content_piracy_events"("session_id", "event_type");

-- CreateIndex
CREATE INDEX "content_piracy_events_severity_created_at_idx" ON "content_piracy_events"("severity", "created_at" DESC);

-- CreateIndex
CREATE INDEX "forensic_audit_log_user_id_created_at_idx" ON "forensic_audit_log"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "forensic_audit_log_material_id_created_at_idx" ON "forensic_audit_log"("material_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "content_access_policies_material_id_key" ON "content_access_policies"("material_id");

-- CreateIndex
CREATE INDEX "concept_mastery_user_id_topic_id_idx" ON "concept_mastery"("user_id", "topic_id");

-- CreateIndex
CREATE INDEX "concept_mastery_user_id_mastery_score_idx" ON "concept_mastery"("user_id", "mastery_score");

-- CreateIndex
CREATE UNIQUE INDEX "concept_mastery_user_id_topic_id_key" ON "concept_mastery"("user_id", "topic_id");

-- CreateIndex
CREATE INDEX "recommendations_user_id_priority_score_idx" ON "recommendations"("user_id", "priority_score" DESC);

-- CreateIndex
CREATE INDEX "recommendations_user_id_is_dismissed_idx" ON "recommendations"("user_id", "is_dismissed");

-- CreateIndex
CREATE INDEX "revision_queue_next_review_at_idx" ON "revision_queue"("next_review_at");

-- CreateIndex
CREATE INDEX "revision_queue_user_id_next_review_at_idx" ON "revision_queue"("user_id", "next_review_at");

-- CreateIndex
CREATE UNIQUE INDEX "revision_queue_user_id_topic_id_key" ON "revision_queue"("user_id", "topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE UNIQUE INDEX "user_analytics_snapshots_user_id_date_interval_key" ON "user_analytics_snapshots"("user_id", "date", "interval");

-- CreateIndex
CREATE UNIQUE INDEX "platform_analytics_snapshots_date_interval_key" ON "platform_analytics_snapshots"("date", "interval");

-- CreateIndex
CREATE UNIQUE INDEX "ledger_accounts_name_key" ON "ledger_accounts"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ledger_accounts_code_key" ON "ledger_accounts"("code");

-- CreateIndex
CREATE INDEX "ledger_entries_transaction_id_idx" ON "ledger_entries"("transaction_id");

-- CreateIndex
CREATE INDEX "ledger_entries_debit_account_id_idx" ON "ledger_entries"("debit_account_id");

-- CreateIndex
CREATE INDEX "ledger_entries_credit_account_id_idx" ON "ledger_entries"("credit_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "QubitLedger_idempotencyKey_key" ON "QubitLedger"("idempotencyKey");

-- CreateIndex
CREATE INDEX "QubitLedger_userId_createdAt_idx" ON "QubitLedger"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "FlashChallenge_date_key" ON "FlashChallenge"("date");

-- CreateIndex
CREATE INDEX "FlashChallenge_date_idx" ON "FlashChallenge"("date");

-- CreateIndex
CREATE INDEX "FlashChallengeAttempt_flashId_score_idx" ON "FlashChallengeAttempt"("flashId", "score" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "FlashChallengeAttempt_flashId_userId_key" ON "FlashChallengeAttempt"("flashId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "MockTestAccess_userId_productId_key" ON "MockTestAccess"("userId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "StudyPod_inviteCode_key" ON "StudyPod"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "StudyPodMember_podId_userId_key" ON "StudyPodMember"("podId", "userId");

-- CreateIndex
CREATE INDEX "StudyPodActivity_podId_createdAt_idx" ON "StudyPodActivity"("podId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "DoubtPost_topicId_createdAt_idx" ON "DoubtPost"("topicId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "DoubtPost_status_idx" ON "DoubtPost"("status");

-- CreateIndex
CREATE UNIQUE INDEX "DoubtVote_userId_doubtId_key" ON "DoubtVote"("userId", "doubtId");

-- CreateIndex
CREATE UNIQUE INDEX "DoubtVote_userId_answerId_key" ON "DoubtVote"("userId", "answerId");

-- CreateIndex
CREATE UNIQUE INDEX "BattleAnswer_sessionId_userId_questionId_key" ON "BattleAnswer"("sessionId", "userId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "StudyPlan_userId_key" ON "StudyPlan"("userId");

-- CreateIndex
CREATE INDEX "StudyPlanEntry_planId_date_idx" ON "StudyPlanEntry"("planId", "date");

-- CreateIndex
CREATE INDEX "AIUsageLog_provider_createdAt_idx" ON "AIUsageLog"("provider", "createdAt");

-- CreateIndex
CREATE INDEX "AIUsageLog_purpose_createdAt_idx" ON "AIUsageLog"("purpose", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionEmbedding_questionId_key" ON "QuestionEmbedding"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionEmbedding_textHash_key" ON "QuestionEmbedding"("textHash");

-- CreateIndex
CREATE INDEX "TNPSCAlert_alertType_createdAt_idx" ON "TNPSCAlert"("alertType", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "DistrictCutoff_examId_district_category_idx" ON "DistrictCutoff"("examId", "district", "category");

-- CreateIndex
CREATE UNIQUE INDEX "DistrictCutoff_examId_district_category_year_key" ON "DistrictCutoff"("examId", "district", "category", "year");

-- CreateIndex
CREATE UNIQUE INDEX "VetriVeeran_userId_key" ON "VetriVeeran"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Achievement_key_key" ON "Achievement"("key");

-- CreateIndex
CREATE UNIQUE INDEX "UserAchievement_userId_achievementId_key" ON "UserAchievement"("userId", "achievementId");

-- CreateIndex
CREATE UNIQUE INDEX "ParentLink_studentId_phone_key" ON "ParentLink"("studentId", "phone");

-- AddForeignKey
ALTER TABLE "auth_otps" ADD CONSTRAINT "auth_otps_email_fkey" FOREIGN KEY ("email") REFERENCES "users"("email") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_target_exams" ADD CONSTRAINT "user_target_exams_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_target_exams" ADD CONSTRAINT "user_target_exams_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materials" ADD CONSTRAINT "materials_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_access_tokens" ADD CONSTRAINT "material_access_tokens_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_reading_progress" ADD CONSTRAINT "material_reading_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_reading_progress" ADD CONSTRAINT "material_reading_progress_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_bookmarks" ADD CONSTRAINT "material_bookmarks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_bookmarks" ADD CONSTRAINT "material_bookmarks_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_ratings" ADD CONSTRAINT "material_ratings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_ratings" ADD CONSTRAINT "material_ratings_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_access_logs" ADD CONSTRAINT "material_access_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_access_logs" ADD CONSTRAINT "material_access_logs_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_sessions" ADD CONSTRAINT "test_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_sessions" ADD CONSTRAINT "test_sessions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_session_items" ADD CONSTRAINT "test_session_items_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "test_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_session_items" ADD CONSTRAINT "test_session_items_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_session_items" ADD CONSTRAINT "test_session_items_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "test_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "test_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_topic_stats" ADD CONSTRAINT "user_topic_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_topic_stats" ADD CONSTRAINT "user_topic_stats_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_topic_stats" ADD CONSTRAINT "user_topic_stats_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_streaks" ADD CONSTRAINT "user_streaks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "streak_rewards" ADD CONSTRAINT "streak_rewards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_sessions" ADD CONSTRAINT "daily_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_sessions" ADD CONSTRAINT "daily_sessions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_sessions" ADD CONSTRAINT "daily_sessions_test_session_id_fkey" FOREIGN KEY ("test_session_id") REFERENCES "test_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_sessions" ADD CONSTRAINT "daily_sessions_concept_material_id_fkey" FOREIGN KEY ("concept_material_id") REFERENCES "materials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_profiles" ADD CONSTRAINT "leaderboard_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_profiles" ADD CONSTRAINT "leaderboard_profiles_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_user_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_wallet_fkey" FOREIGN KEY ("user_id") REFERENCES "wallets"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pricing_plans" ADD CONSTRAINT "pricing_plans_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "pricing_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creators" ADD CONSTRAINT "creators_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_kyc_documents" ADD CONSTRAINT "creator_kyc_documents_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "creators"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_submissions" ADD CONSTRAINT "creator_submissions_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "creators"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_submissions" ADD CONSTRAINT "creator_submissions_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_submissions" ADD CONSTRAINT "creator_submissions_published_material_id_fkey" FOREIGN KEY ("published_material_id") REFERENCES "materials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_earnings" ADD CONSTRAINT "creator_earnings_creator_user_id_fkey" FOREIGN KEY ("creator_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_earnings" ADD CONSTRAINT "creator_earnings_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_earnings" ADD CONSTRAINT "creator_earnings_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creator_withdrawals" ADD CONSTRAINT "creator_withdrawals_creator_user_id_fkey" FOREIGN KEY ("creator_user_id") REFERENCES "creators"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral_codes" ADD CONSTRAINT "referral_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_code_fkey" FOREIGN KEY ("code") REFERENCES "referral_codes"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_progress" ADD CONSTRAINT "onboarding_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integrity_violations" ADD CONSTRAINT "integrity_violations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_devices" ADD CONSTRAINT "user_devices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewer_sessions" ADD CONSTRAINT "viewer_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewer_sessions" ADD CONSTRAINT "viewer_sessions_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_piracy_events" ADD CONSTRAINT "content_piracy_events_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "viewer_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_piracy_events" ADD CONSTRAINT "content_piracy_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_piracy_events" ADD CONSTRAINT "content_piracy_events_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forensic_audit_log" ADD CONSTRAINT "forensic_audit_log_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "viewer_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_access_policies" ADD CONSTRAINT "content_access_policies_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_mastery" ADD CONSTRAINT "concept_mastery_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_mastery" ADD CONSTRAINT "concept_mastery_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revision_queue" ADD CONSTRAINT "revision_queue_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revision_queue" ADD CONSTRAINT "revision_queue_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_analytics_snapshots" ADD CONSTRAINT "user_analytics_snapshots_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_debit_account_id_fkey" FOREIGN KEY ("debit_account_id") REFERENCES "ledger_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_credit_account_id_fkey" FOREIGN KEY ("credit_account_id") REFERENCES "ledger_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QubitLedger" ADD CONSTRAINT "QubitLedger_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FlashChallengeAttempt" ADD CONSTRAINT "FlashChallengeAttempt_flashId_fkey" FOREIGN KEY ("flashId") REFERENCES "FlashChallenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FlashChallengeAttempt" ADD CONSTRAINT "FlashChallengeAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MockTestProduct" ADD CONSTRAINT "MockTestProduct_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MockTestAccess" ADD CONSTRAINT "MockTestAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MockTestAccess" ADD CONSTRAINT "MockTestAccess_productId_fkey" FOREIGN KEY ("productId") REFERENCES "MockTestProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPodMember" ADD CONSTRAINT "StudyPodMember_podId_fkey" FOREIGN KEY ("podId") REFERENCES "StudyPod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPodMember" ADD CONSTRAINT "StudyPodMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPodActivity" ADD CONSTRAINT "StudyPodActivity_podId_fkey" FOREIGN KEY ("podId") REFERENCES "StudyPod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPodActivity" ADD CONSTRAINT "StudyPodActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoubtPost" ADD CONSTRAINT "DoubtPost_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoubtAnswer" ADD CONSTRAINT "DoubtAnswer_doubtId_fkey" FOREIGN KEY ("doubtId") REFERENCES "DoubtPost"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoubtAnswer" ADD CONSTRAINT "DoubtAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoubtVote" ADD CONSTRAINT "DoubtVote_doubtId_fkey" FOREIGN KEY ("doubtId") REFERENCES "DoubtPost"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoubtVote" ADD CONSTRAINT "DoubtVote_answerId_fkey" FOREIGN KEY ("answerId") REFERENCES "DoubtAnswer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BattleSession" ADD CONSTRAINT "BattleSession_challengerId_fkey" FOREIGN KEY ("challengerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BattleSession" ADD CONSTRAINT "BattleSession_opponentId_fkey" FOREIGN KEY ("opponentId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BattleAnswer" ADD CONSTRAINT "BattleAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "BattleSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPlan" ADD CONSTRAINT "StudyPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyPlanEntry" ADD CONSTRAINT "StudyPlanEntry_planId_fkey" FOREIGN KEY ("planId") REFERENCES "StudyPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionEmbedding" ADD CONSTRAINT "QuestionEmbedding_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DistrictCutoff" ADD CONSTRAINT "DistrictCutoff_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetriVeeran" ADD CONSTRAINT "VetriVeeran_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionUploadBatch" ADD CONSTRAINT "QuestionUploadBatch_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentLink" ADD CONSTRAINT "ParentLink_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
