import { getSearchClient } from "@/src/common/elasticsearch";

const SEARCH_INDEX = "ranko_content_v1";

export async function ensureSearchIndex() {
  const client = getSearchClient();

  const exists = await client.indices.exists({ index: SEARCH_INDEX });
  if (exists) {
    console.log(`Elasticsearch index ${SEARCH_INDEX} already exists`);
    return;
  }

  await client.indices.create({
    index: SEARCH_INDEX,
    body: {
      settings: {
        number_of_shards: 1,
        number_of_replicas: 0,
        analysis: {
          analyzer: {
            tamil_english: {
              type: "custom",
              tokenizer: "standard",
              filter: ["lowercase", "stop"],
            },
          },
        },
      },
      mappings: {
        properties: {
          entityType: { type: "keyword" },
          materialId: { type: "keyword" },
          questionId: { type: "keyword" },
          examId: { type: "keyword" },
          subjectId: { type: "keyword" },
          topicId: { type: "keyword" },
          languageMode: { type: "keyword" },
          difficulty: { type: "keyword" },
          titleTa: { type: "text", analyzer: "tamil_english" },
          titleEn: { type: "text", analyzer: "tamil_english" },
          summaryTa: { type: "text", analyzer: "tamil_english" },
          summaryEn: { type: "text", analyzer: "tamil_english" },
          questionTa: { type: "text", analyzer: "tamil_english" },
          questionEn: { type: "text", analyzer: "tamil_english" },
          searchableText: { type: "text", analyzer: "tamil_english" },
          createdAt: { type: "date" },
        },
      },
    },
  });

  console.log(`Elasticsearch index ${SEARCH_INDEX} created`);
}
