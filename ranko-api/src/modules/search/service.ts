import { db } from "@/src/common/db";
import { getRedis } from "@/src/common/redis";

const SEARCH_CACHE_TTL = 120; // seconds
const AUTOCOMPLETE_CACHE_TTL = 300; // seconds

function sanitizeQuery(q: string): string {
  return q.replace(/[&|!():<>\\"]/g, " ").trim();
}

function buildTsQuery(q: string): string {
  const cleaned = sanitizeQuery(q);
  const terms = cleaned.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return "";
  return terms.map((t) => `${t}:*`).join(" & ");
}

// ── Material Indexing (trigger-based via generated column) ─────────

export async function indexMaterialDocument(input: {
  materialId: string;
  examId: string;
  subjectId: string;
  topicId: string;
  titleTa: string;
  titleEn?: string | null;
  summaryTa?: string | null;
  summaryEn?: string | null;
  languageMode: string;
}) {
  // search_vector is a GENERATED ALWAYS AS column, so it auto-updates.
  // Just invalidate any cached search results that might include this material.
  await invalidateSearchCache(input.examId);
}

export async function indexQuestionDocument(input: {
  questionId: string;
  examId: string;
  topicId: string;
  questionTa: string;
  questionEn?: string | null;
  languageMode: string;
  difficulty: string;
}) {
  // search_vector auto-updates via generated column.
  await invalidateSearchCache(input.examId);
}

// ── Search Content via PostgreSQL Full-Text Search ─────────────────

export async function searchContent(input: {
  query: string;
  language: "ta" | "en" | "bilingual";
  examId?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = Math.min(input.pageSize ?? 20, 50);
  const offset = (page - 1) * pageSize;
  const tsq = buildTsQuery(input.query);
  const cacheKey = `search:${input.examId || "all"}:${input.language}:${input.query}:${page}:${pageSize}`;

  // Check Redis cache
  try {
    const redis = getRedis();
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch {
    // Redis unavailable, proceed with DB query
  }

  const results: any[] = [];
  let total = 0;

  if (tsq) {
    // Full-text search with ranking
    const materialRows = await db`
      SELECT
        m.id AS id,
        'material' AS entity_type,
        m.title_en AS title_en,
        m.title_ta AS title_ta,
        m.summary_en AS summary_en,
        m.summary_ta AS summary_ta,
        m.kind AS kind,
        m.language_mode AS language_mode,
        m.is_premium AS is_premium,
        m.price_paise AS price_paise,
        m.status AS status,
        t.name_en AS topic_name_en,
        t.name_ta AS topic_name_ta,
        s.name_en AS subject_name_en,
        s.name_ta AS subject_name_ta,
        ts_rank(m.search_vector, to_tsquery('simple', ${tsq})) AS rank
      FROM materials m
      LEFT JOIN topics t ON t.id = m.topic_id
      LEFT JOIN subjects s ON s.id = t.subject_id
      WHERE m.search_vector @@ to_tsquery('simple', ${tsq})
        AND m.status = 'published'
        ${input.examId ? db`AND t.subject_id IN (SELECT id FROM subjects WHERE exam_id = ${input.examId})` : db``}
        ${input.language !== "bilingual" ? db`AND m.language_mode IN (${input.language}, 'bilingual')` : db``}
      ORDER BY rank DESC, m.created_at DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    const countRows = await db`
      SELECT COUNT(*) AS total
      FROM materials m
      LEFT JOIN topics t ON t.id = m.topic_id
      LEFT JOIN subjects s ON s.id = t.subject_id
      WHERE m.search_vector @@ to_tsquery('simple', ${tsq})
        AND m.status = 'published'
        ${input.examId ? db`AND t.subject_id IN (SELECT id FROM subjects WHERE exam_id = ${input.examId})` : db``}
        ${input.language !== "bilingual" ? db`AND m.language_mode IN (${input.language}, 'bilingual')` : db``}
    `;

    total = Number(countRows[0]?.total ?? 0);
    results.push(...materialRows);
  }

  // Fallback: trigram similarity search when tsquery yields no results or query is too short
  if (results.length === 0 && input.query.length >= 2) {
    const likePattern = `%${input.query.toLowerCase()}%`;

    const fuzzyMaterials = await db`
      SELECT
        m.id AS id,
        'material' AS entity_type,
        m.title_en AS title_en,
        m.title_ta AS title_ta,
        m.summary_en AS summary_en,
        m.summary_ta AS summary_ta,
        m.kind AS kind,
        m.language_mode AS language_mode,
        m.is_premium AS is_premium,
        m.price_paise AS price_paise,
        m.status AS status,
        t.name_en AS topic_name_en,
        t.name_ta AS topic_name_ta,
        s.name_en AS subject_name_en,
        s.name_ta AS subject_name_ta,
        GREATEST(
          similarity(m.title_ta, ${input.query}),
          similarity(coalesce(m.title_en, ''), ${input.query})
        ) AS rank
      FROM materials m
      LEFT JOIN topics t ON t.id = m.topic_id
      LEFT JOIN subjects s ON s.id = t.subject_id
      WHERE m.status = 'published'
        AND (
          m.title_ta ILIKE ${likePattern}
          OR coalesce(m.title_en, '') ILIKE ${likePattern}
          OR coalesce(m.summary_ta, '') ILIKE ${likePattern}
          OR coalesce(m.summary_en, '') ILIKE ${likePattern}
        )
        ${input.examId ? db`AND t.subject_id IN (SELECT id FROM subjects WHERE exam_id = ${input.examId})` : db``}
        ${input.language !== "bilingual" ? db`AND m.language_mode IN (${input.language}, 'bilingual')` : db``}
      ORDER BY rank DESC, m.created_at DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    if (results.length === 0) {
      const fuzzyCountRows = await db`
        SELECT COUNT(*) AS total
        FROM materials m
        LEFT JOIN topics t ON t.id = m.topic_id
        WHERE m.status = 'published'
          AND (
            m.title_ta ILIKE ${likePattern}
            OR coalesce(m.title_en, '') ILIKE ${likePattern}
            OR coalesce(m.summary_ta, '') ILIKE ${likePattern}
            OR coalesce(m.summary_en, '') ILIKE ${likePattern}
          )
          ${input.examId ? db`AND t.subject_id IN (SELECT id FROM subjects WHERE exam_id = ${input.examId})` : db``}
          ${input.language !== "bilingual" ? db`AND m.language_mode IN (${input.language}, 'bilingual')` : db``}
      `;
      total = Number(fuzzyCountRows[0]?.total ?? 0);
    }
    results.push(...fuzzyMaterials);
  }

  const items = results.map((r) => ({
    id: r.id,
    entityType: r.entity_type,
    title: r.title_en || r.title_ta,
    titleTa: r.title_ta,
    titleEn: r.title_en,
    summary: r.summary_en || r.summary_ta,
    kind: r.kind,
    languageMode: r.language_mode,
    isPremium: r.is_premium,
    pricePaise: r.price_paise,
    topicName: r.topic_name_en || r.topic_name_ta,
    subjectName: r.subject_name_en || r.subject_name_ta,
    score: Number(r.rank ?? 0),
  }));

  const result = { page, pageSize, total, items, source: "postgresql" };

  // Cache the result
  try {
    const redis = getRedis();
    await redis.set(cacheKey, JSON.stringify(result), "EX", SEARCH_CACHE_TTL);
  } catch {
    // Redis unavailable, skip caching
  }

  return result;
}

// ── Autocomplete Suggestions ───────────────────────────────────────

export async function getAutocompleteSuggestions(query: string, examId?: string) {
  if (query.length < 2) return [];

  const cacheKey = `autocomplete:${examId || "all"}:${query}`;

  try {
    const redis = getRedis();
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch {
    // Redis unavailable
  }

  const likePattern = `%${query.toLowerCase()}%`;

  const suggestions: string[] = [];

  // Get suggestions from material titles
  const materialSuggestions = await db`
    SELECT DISTINCT ON (title) title
    FROM (
      SELECT title_ta AS title, similarity(title_ta, ${query}) AS sim
      FROM materials WHERE status = 'published' AND title_ta ILIKE ${likePattern}
      UNION
      SELECT title_en AS title, similarity(title_en, ${query}) AS sim
      FROM materials WHERE status = 'published' AND title_en IS NOT NULL AND title_en ILIKE ${likePattern}
    ) sub
    WHERE title IS NOT NULL
    ORDER BY title, sim DESC
    LIMIT 5
  `;

  suggestions.push(...materialSuggestions.map((r: any) => r.title).filter(Boolean));

  // Get suggestions from topic names
  const topicSuggestions = await db`
    SELECT DISTINCT ON (name) name
    FROM (
      SELECT name_ta AS name, similarity(name_ta, ${query}) AS sim
      FROM topics WHERE name_ta ILIKE ${likePattern}
      UNION
      SELECT name_en AS name, similarity(name_en, ${query}) AS sim
      FROM topics WHERE name_en IS NOT NULL AND name_en ILIKE ${likePattern}
    ) sub
    WHERE name IS NOT NULL
    ORDER BY name, sim DESC
    LIMIT 5
  `;

  suggestions.push(...topicSuggestions.map((r: any) => r.name).filter(Boolean));

  const unique = Array.from(new Set(suggestions)).slice(0, 8);

  try {
    const redis = getRedis();
    await redis.set(cacheKey, JSON.stringify(unique), "EX", AUTOCOMPLETE_CACHE_TTL);
  } catch {
    // Redis unavailable
  }

  return unique;
}

// ── Cache Invalidation ─────────────────────────────────────────────

async function invalidateSearchCache(examId?: string) {
  try {
    const redis = getRedis();
    const pattern = `search:${examId || "*"}:*`;
    const keys = await redis.keys(pattern);
    if (keys.length > 0) await redis.del(...keys);
  } catch {
    // Redis unavailable, skip
  }
}
