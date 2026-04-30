-- ═══════════════════════════════════════════════════════════════════
-- Ranko Migration 004: PostgreSQL Full-Text Search
-- Replaces Elasticsearch with native PG search (tsvector + pg_trgm)
-- ═══════════════════════════════════════════════════════════════════

-- Enable pg_trgm extension for fuzzy/trigram matching (Tamil + English)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ───────────────────────────────────────────────────────────────────
-- 1. Materials: Add search_vector column + GIN index
-- ───────────────────────────────────────────────────────────────────

ALTER TABLE materials
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('simple', coalesce(title_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(title_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(summary_ta, '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(summary_en, '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(kind::text, '')), 'C')
    ) STORED;

-- GIN index for fast full-text search on materials
CREATE INDEX IF NOT EXISTS idx_materials_search_vector
  ON materials USING GIN (search_vector);

-- Trigram indexes for fuzzy matching on Tamil and English titles
CREATE INDEX IF NOT EXISTS idx_materials_title_ta_trgm
  ON materials USING GIN (title_ta gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_materials_title_en_trgm
  ON materials USING GIN (title_en gin_trgm_ops) WHERE title_en IS NOT NULL;

-- ───────────────────────────────────────────────────────────────────
-- 2. Questions: Add search_vector column + GIN index
-- ───────────────────────────────────────────────────────────────────

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('simple', coalesce(question_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(question_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(array_to_string(options_ta, ' '), '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(array_to_string(options_en, ' '), '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(explanation_ta, '')), 'C') ||
      setweight(to_tsvector('simple', coalesce(explanation_en, '')), 'C') ||
      setweight(to_tsvector('simple', coalesce(difficulty::text, '')), 'D')
    ) STORED;

-- GIN index for fast full-text search on questions
CREATE INDEX IF NOT EXISTS idx_questions_search_vector
  ON questions USING GIN (search_vector);

-- Trigram indexes for fuzzy matching on question text
CREATE INDEX IF NOT EXISTS idx_questions_question_ta_trgm
  ON questions USING GIN (question_ta gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_questions_question_en_trgm
  ON questions USING GIN (question_en gin_trgm_ops) WHERE question_en IS NOT NULL;

-- ───────────────────────────────────────────────────────────────────
-- 3. Topics: Add search_vector column + GIN index
-- ───────────────────────────────────────────────────────────────────

ALTER TABLE topics
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('simple', coalesce(name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(code, '')), 'B')
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_topics_search_vector
  ON topics USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_topics_name_ta_trgm
  ON topics USING GIN (name_ta gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_topics_name_en_trgm
  ON topics USING GIN (name_en gin_trgm_ops);

-- ───────────────────────────────────────────────────────────────────
-- 4. Subjects: Add search_vector column + GIN index
-- ───────────────────────────────────────────────────────────────────

ALTER TABLE subjects
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('simple', coalesce(name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(code, '')), 'B')
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_subjects_search_vector
  ON subjects USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_subjects_name_ta_trgm
  ON subjects USING GIN (name_ta gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_subjects_name_en_trgm
  ON subjects USING GIN (name_en gin_trgm_ops);

-- ───────────────────────────────────────────────────────────────────
-- 5. Exams: Add search_vector column + GIN index
-- ───────────────────────────────────────────────────────────────────

ALTER TABLE exams
  ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('simple', coalesce(name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(code, '')), 'B')
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_exams_search_vector
  ON exams USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_exams_name_ta_trgm
  ON exams USING GIN (name_ta gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_exams_name_en_trgm
  ON exams USING GIN (name_en gin_trgm_ops);

-- ───────────────────────────────────────────────────────────────────
-- 6. Refresh existing materialized search data
-- ───────────────────────────────────────────────────────────────────
-- Generated columns auto-populate on INSERT/UPDATE, but for existing
-- rows we need to trigger an update to fill the search_vector.
UPDATE materials SET id = id WHERE id IS NOT NULL;
UPDATE questions SET id = id WHERE id IS NOT NULL;
UPDATE topics SET id = id WHERE id IS NOT NULL;
UPDATE subjects SET id = id WHERE id IS NOT NULL;
UPDATE exams SET id = id WHERE id IS NOT NULL;
