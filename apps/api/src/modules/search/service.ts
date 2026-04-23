import { getSearchClient } from "@/src/common/elasticsearch";

const SEARCH_INDEX = "ranko_content_v1";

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
  const client = getSearchClient();

  await client.index({
    index: SEARCH_INDEX,
    id: `material:${input.materialId}`,
    document: {
      entityType: "material",
      materialId: input.materialId,
      examId: input.examId,
      subjectId: input.subjectId,
      topicId: input.topicId,
      languageMode: input.languageMode,
      titleTa: input.titleTa,
      titleEn: input.titleEn ?? "",
      summaryTa: input.summaryTa ?? "",
      summaryEn: input.summaryEn ?? "",
      searchableText: [input.titleTa, input.titleEn, input.summaryTa, input.summaryEn]
        .filter(Boolean)
        .join(" ")
    },
    refresh: "wait_for"
  });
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
  const client = getSearchClient();

  await client.index({
    index: SEARCH_INDEX,
    id: `question:${input.questionId}`,
    document: {
      entityType: "question",
      questionId: input.questionId,
      examId: input.examId,
      topicId: input.topicId,
      languageMode: input.languageMode,
      difficulty: input.difficulty,
      questionTa: input.questionTa,
      questionEn: input.questionEn ?? "",
      searchableText: `${input.questionTa} ${input.questionEn ?? ""}`
    },
    refresh: "wait_for"
  });
}

export async function searchContent(input: {
  query: string;
  language: "ta" | "en" | "bilingual";
  examId?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const from = (page - 1) * pageSize;

  const client = getSearchClient();
  const result = await client.search({
    index: SEARCH_INDEX,
    from,
    size: pageSize,
    query: {
      bool: {
        must: [
          {
            multi_match: {
              query: input.query,
              fields: ["titleTa^3", "titleEn^3", "questionTa^2", "questionEn^2", "searchableText"],
              fuzziness: "AUTO"
            }
          }
        ],
        filter: [
          ...(input.examId ? [{ term: { examId: input.examId } }] : []),
          ...(input.language !== "bilingual" ? [{ term: { languageMode: input.language } }] : [])
        ]
      }
    }
  });

  const hits = result.hits.hits.map((hit) => ({
    id: hit._id,
    score: hit._score,
    ...(typeof hit._source === "object" && hit._source ? hit._source : {})
  }));

  const total = typeof result.hits.total === "number" ? result.hits.total : result.hits.total?.value ?? 0;

  return {
    page,
    pageSize,
    total,
    items: hits
  };
}
