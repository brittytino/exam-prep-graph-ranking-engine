import { request } from "../../../lib/effect/ApiClient";
import { ListQuestionsResponseSchema } from "./adminQuestionsSchema";

export const adminQuestionsService = {
  listQuestions: (examId?: string, topicId?: string) => {
    const search = new URLSearchParams();
    if (examId) search.set("examId", examId);
    if (topicId) search.set("topicId", topicId);
    const queryString = search.toString() ? `?${search.toString()}` : "";
    return request(`/api/admin/questions${queryString}`, ListQuestionsResponseSchema, {
      method: "GET",
    });
  },
};
