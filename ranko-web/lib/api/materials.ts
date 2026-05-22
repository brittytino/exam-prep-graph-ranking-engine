import { fetchApi } from "./client";
import { ListMaterialsResponseSchema, SignedUrlResponseSchema } from "../schemas/materials";

export const materialsApi = {
  listMaterials: async (params?: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      if (params.examId) searchParams.set("examId", params.examId);
      if (params.topicId) searchParams.set("topicId", params.topicId);
      if (params.kind) searchParams.set("kind", params.kind);
      if (params.page) searchParams.set("page", params.page.toString());
      if (params.limit) searchParams.set("limit", params.limit.toString());
    }
    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
    return fetchApi(`/api/materials${query}`, ListMaterialsResponseSchema, {
      method: "GET",
    });
  },

  getSignedUrl: async (materialId: string) => {
    return fetchApi(`/api/materials/${materialId}`, SignedUrlResponseSchema, {
      method: "GET",
    });
  },
};
