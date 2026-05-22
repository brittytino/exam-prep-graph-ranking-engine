-- ═══════════════════════════════════════════════════
--  Migration 012 — Referral System
-- ═══════════════════════════════════════════════════

DO $$ BEGIN
  CREATE TYPE referral_status AS ENUM ('pending','credited','rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS referral_codes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  code       VARCHAR(20) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS referrals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referee_id  UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  code        VARCHAR(20) NOT NULL REFERENCES referral_codes(code) ON DELETE CASCADE,
  status      referral_status NOT NULL DEFAULT 'pending',
  credited_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer
  ON referrals(referrer_id, status);
