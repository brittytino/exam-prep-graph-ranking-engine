-- ═══════════════════════════════════════════════════
--  Qubra — Payment Idempotency Constraints
-- ═══════════════════════════════════════════════════

-- Unique constraint on subscriptions per transaction to prevent duplicate webhook processing
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_transaction_id_unique
  ON subscriptions (transaction_id)
  WHERE status = 'active';

-- Unique constraint on creator_earnings to prevent duplicate earnings records
CREATE UNIQUE INDEX IF NOT EXISTS idx_creator_earnings_unique
  ON creator_earnings (creator_user_id, material_id, purchase_id);
