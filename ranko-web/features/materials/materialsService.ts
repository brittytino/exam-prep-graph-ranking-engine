import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { ListMaterialsResponseSchema, SignedUrlResponseSchema } from "./materialsSchema";

export const materialsService = {
  listMaterials: (params?: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number; isPremium?: string }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      if (params.examId) searchParams.set("examId", params.examId);
      if (params.topicId) searchParams.set("topicId", params.topicId);
      if (params.kind) searchParams.set("kind", params.kind);
      if (params.page) searchParams.set("page", params.page.toString());
      if (params.limit) searchParams.set("limit", params.limit.toString());
      if (params.isPremium) searchParams.set("isPremium", params.isPremium);
    }
    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
    return request(
      `/api/materials${query}`,
      ListMaterialsResponseSchema,
      { method: "GET" }
    );
  },

  getSignedUrl: (materialId: string) => {
    return request(
      `/api/materials/${materialId}`,
      SignedUrlResponseSchema,
      { method: "GET" }
    );
  },
};
