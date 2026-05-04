-- ═══════════════════════════════════════════════════════════════════
-- Ranko Migration 004: PostgreSQL Full-Text Search
-- Replaces Elasticsearch with native PG search (tsvector + pg_trgm)
-- PostgreSQL 16-safe: uses mutable columns + trigger updates (not generated)
-- ═══════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Add search vector columns
ALTER TABLE materials ADD COLUMN IF NOT EXISTS search_vector tsvector;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS search_vector tsvector;
ALTER TABLE topics ADD COLUMN IF NOT EXISTS search_vector tsvector;
ALTER TABLE subjects ADD COLUMN IF NOT EXISTS search_vector tsvector;
ALTER TABLE exams ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Trigger function to keep vectors updated on INSERT/UPDATE
CREATE OR REPLACE FUNCTION ranko_update_search_vectors()
RETURNS trigger AS $$
BEGIN
  IF TG_TABLE_NAME = 'materials' THEN
    NEW.search_vector :=
      setweight(to_tsvector('simple', coalesce(NEW.title_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.title_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.summary_ta, '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(NEW.summary_en, '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(NEW.kind::text, '')), 'C');
  ELSIF TG_TABLE_NAME = 'questions' THEN
    NEW.search_vector :=
      setweight(to_tsvector('simple', coalesce(NEW.question_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.question_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(array_to_string(NEW.options_ta, ' '), '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(array_to_string(NEW.options_en, ' '), '')), 'B') ||
      setweight(to_tsvector('simple', coalesce(NEW.explanation_ta, '')), 'C') ||
      setweight(to_tsvector('simple', coalesce(NEW.explanation_en, '')), 'C') ||
      setweight(to_tsvector('simple', coalesce(NEW.difficulty::text, '')), 'D');
  ELSIF TG_TABLE_NAME = 'topics' THEN
    NEW.search_vector :=
      setweight(to_tsvector('simple', coalesce(NEW.name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.code, '')), 'B');
  ELSIF TG_TABLE_NAME = 'subjects' THEN
    NEW.search_vector :=
      setweight(to_tsvector('simple', coalesce(NEW.name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.code, '')), 'B');
  ELSIF TG_TABLE_NAME = 'exams' THEN
    NEW.search_vector :=
      setweight(to_tsvector('simple', coalesce(NEW.name_ta, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.name_en, '')), 'A') ||
      setweight(to_tsvector('simple', coalesce(NEW.code, '')), 'B');
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate triggers idempotently
DROP TRIGGER IF EXISTS trg_materials_search_vector ON materials;
CREATE TRIGGER trg_materials_search_vector
BEFORE INSERT OR UPDATE OF title_ta, title_en, summary_ta, summary_en, kind ON materials
FOR EACH ROW EXECUTE FUNCTION ranko_update_search_vectors();

DROP TRIGGER IF EXISTS trg_questions_search_vector ON questions;
CREATE TRIGGER trg_questions_search_vector
BEFORE INSERT OR UPDATE OF question_ta, question_en, options_ta, options_en, explanation_ta, explanation_en, difficulty ON questions
FOR EACH ROW EXECUTE FUNCTION ranko_update_search_vectors();

DROP TRIGGER IF EXISTS trg_topics_search_vector ON topics;
CREATE TRIGGER trg_topics_search_vector
BEFORE INSERT OR UPDATE OF name_ta, name_en, code ON topics
FOR EACH ROW EXECUTE FUNCTION ranko_update_search_vectors();

DROP TRIGGER IF EXISTS trg_subjects_search_vector ON subjects;
CREATE TRIGGER trg_subjects_search_vector
BEFORE INSERT OR UPDATE OF name_ta, name_en, code ON subjects
FOR EACH ROW EXECUTE FUNCTION ranko_update_search_vectors();

DROP TRIGGER IF EXISTS trg_exams_search_vector ON exams;
CREATE TRIGGER trg_exams_search_vector
BEFORE INSERT OR UPDATE OF name_ta, name_en, code ON exams
FOR EACH ROW EXECUTE FUNCTION ranko_update_search_vectors();

-- Backfill existing rows
UPDATE materials SET title_ta = title_ta;
UPDATE questions SET question_ta = question_ta;
UPDATE topics SET name_ta = name_ta;
UPDATE subjects SET name_ta = name_ta;
UPDATE exams SET name_ta = name_ta;

-- Full-text indexes
CREATE INDEX IF NOT EXISTS idx_materials_search_vector ON materials USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_questions_search_vector ON questions USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_topics_search_vector ON topics USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_subjects_search_vector ON subjects USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_exams_search_vector ON exams USING GIN (search_vector);

-- Trigram indexes for fuzzy matching
CREATE INDEX IF NOT EXISTS idx_materials_title_ta_trgm ON materials USING GIN (title_ta gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_materials_title_en_trgm ON materials USING GIN (title_en gin_trgm_ops) WHERE title_en IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_questions_question_ta_trgm ON questions USING GIN (question_ta gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_questions_question_en_trgm ON questions USING GIN (question_en gin_trgm_ops) WHERE question_en IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_topics_name_ta_trgm ON topics USING GIN (name_ta gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_topics_name_en_trgm ON topics USING GIN (name_en gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_subjects_name_ta_trgm ON subjects USING GIN (name_ta gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_subjects_name_en_trgm ON subjects USING GIN (name_en gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_exams_name_ta_trgm ON exams USING GIN (name_ta gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_exams_name_en_trgm ON exams USING GIN (name_en gin_trgm_ops);
