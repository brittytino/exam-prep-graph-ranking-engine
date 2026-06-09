import { request } from "../../../lib/effect/ApiClient";
import { ListExamsResponseSchema } from "./adminExamsSchema";

export const adminExamsService = {
  listExams: () => {
    return request("/api/admin/exams", ListExamsResponseSchema, {
      method: "GET",
    });
  },
};
