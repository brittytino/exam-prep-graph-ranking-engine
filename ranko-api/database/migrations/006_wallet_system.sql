-- ═══════════════════════════════════════════════════
--  Migration 006 — Wallet System
-- ═══════════════════════════════════════════════════

DO $$ BEGIN
  CREATE TYPE wallet_tx_type AS ENUM (
    'onboarding_bonus','purchase','top_up','reward',
    'streak_reward','leaderboard_reward','referral_reward',
    'refund','creator_earning','payout','admin_grant','adjustment'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS wallets (
  user_id       UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance_paise INT NOT NULL DEFAULT 0 CHECK (balance_paise >= 0),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_paise          INT NOT NULL,
  balance_after_paise   INT NOT NULL,
  type                  wallet_tx_type NOT NULL,
  reference_id          UUID,
  reference_type        VARCHAR(50),
  idempotency_key       VARCHAR(255) NOT NULL UNIQUE,
  metadata              JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_created
  ON wallet_transactions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_idempotency
  ON wallet_transactions(idempotency_key);

-- Trigger to update wallet updated_at
CREATE OR REPLACE FUNCTION update_wallet_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE wallets SET updated_at = NOW() WHERE user_id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_wallet_transaction_timestamp ON wallet_transactions;
CREATE TRIGGER trg_wallet_transaction_timestamp
  AFTER INSERT ON wallet_transactions
  FOR EACH ROW EXECUTE FUNCTION update_wallet_timestamp();
