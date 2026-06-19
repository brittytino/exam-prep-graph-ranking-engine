-- ═══════════════════════════════════════════════════
--  Migration 014 — Subscription Improvements
-- ═══════════════════════════════════════════════════

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS trial_ends_at        TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancelled_at         TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS grace_period_ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS auto_renew           BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE pricing_plans
  ADD COLUMN IF NOT EXISTS is_trial    BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS trial_days  INT NOT NULL DEFAULT 0;

-- Insert default pricing plans (idempotent)
INSERT INTO pricing_plans (code, title_ta, title_en, amount_paise, duration_days, is_active, updated_at)
VALUES
  ('free',      'இலவசம்',       'Free Plan',         0,       0,   TRUE, CURRENT_TIMESTAMP),
  ('monthly',   'மாத திட்டம்',  'Monthly Premium', 19900,    30,   TRUE, CURRENT_TIMESTAMP),
  ('quarterly', 'காலாண்டு',     'Quarterly Plan',  49900,    90,   TRUE, CURRENT_TIMESTAMP),
  ('annual',    'வருடாந்திர',   'Annual Plan',    149900,   365,   TRUE, CURRENT_TIMESTAMP),
  ('trial',     'சோதனை திட்டம்','7-Day Free Trial',    0,     7,   TRUE, CURRENT_TIMESTAMP)
ON CONFLICT (code) DO NOTHING;
