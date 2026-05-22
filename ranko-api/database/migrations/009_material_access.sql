-- ═══════════════════════════════════════════════════
--  Migration 009 — Material Access, Progress, Bookmarks, Ratings
-- ═══════════════════════════════════════════════════

-- Access tokens with TTL (short-lived signed URL tokens)
CREATE TABLE IF NOT EXISTS material_access_tokens (
  token       VARCHAR(255) PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  used        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_material_access_tokens_expires
  ON material_access_tokens(expires_at) WHERE used = FALSE;

-- Reading progress (PDF page tracking)
CREATE TABLE IF NOT EXISTS material_reading_progress (
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  material_id   UUID REFERENCES materials(id) ON DELETE CASCADE,
  last_page_read INT NOT NULL DEFAULT 1,
  total_pages    INT,
  completed      BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, material_id)
);

CREATE INDEX IF NOT EXISTS idx_material_reading_progress_user
  ON material_reading_progress(user_id, updated_at DESC);

-- Bookmarks
CREATE TABLE IF NOT EXISTS material_bookmarks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, material_id)
);

CREATE INDEX IF NOT EXISTS idx_material_bookmarks_user
  ON material_bookmarks(user_id, created_at DESC);

-- Ratings
CREATE TABLE IF NOT EXISTS material_ratings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  rating      INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, material_id)
);

-- Add preview_pages and total_pages to materials
ALTER TABLE materials ADD COLUMN IF NOT EXISTS preview_pages INT NOT NULL DEFAULT 3;
ALTER TABLE materials ADD COLUMN IF NOT EXISTS total_pages INT;
