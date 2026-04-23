import { Client } from "@elastic/elasticsearch";
import { env } from "@/src/config/env";

let client: Client | null = null;

export function getSearchClient() {
  if (!client) {
    client = new Client({
      node: env.ELASTICSEARCH_NODE,
      auth: env.ELASTICSEARCH_API_KEY
        ? {
            apiKey: env.ELASTICSEARCH_API_KEY
          }
        : undefined
    });
  }
  return client;
}
