-- ═══════════════════════════════════════════════════
--  Migration 013 — Creator KYC + Extended Creators
-- ═══════════════════════════════════════════════════

ALTER TABLE creators
  ADD COLUMN IF NOT EXISTS pan_number           TEXT,
  ADD COLUMN IF NOT EXISTS bank_account_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS ifsc                 TEXT,
  ADD COLUMN IF NOT EXISTS withdrawal_minimum_paise INT NOT NULL DEFAULT 50000,
  ADD COLUMN IF NOT EXISTS tier                 TEXT NOT NULL DEFAULT 'verified';

CREATE TABLE IF NOT EXISTS creator_kyc_documents (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id           UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  doc_type             VARCHAR(50) NOT NULL,
  cloudinary_public_id TEXT NOT NULL,
  verification_status  VARCHAR(20) NOT NULL DEFAULT 'pending',
  reviewed_by          UUID REFERENCES users(id),
  review_notes         TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add file_hash to creator_submissions for duplicate detection
ALTER TABLE creator_submissions
  ADD COLUMN IF NOT EXISTS file_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_creator_submissions_hash
  ON creator_submissions(file_hash) WHERE file_hash IS NOT NULL;

-- Add processed_by to creator_withdrawals
ALTER TABLE creator_withdrawals
  ADD COLUMN IF NOT EXISTS processed_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS processed_at TIMESTAMPTZ;
