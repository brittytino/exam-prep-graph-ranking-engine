import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { ListExamsResponseSchema, UserTargetExamsResponseSchema } from "./academicSchema";

export const academicService = {
  listExams: () => {
    return request(
      "/api/exams",
      ListExamsResponseSchema,
      { method: "GET" }
    );
  },
  
  getUserTargetExams: () => {
    return request(
      "/api/user/target-exams",
      UserTargetExamsResponseSchema,
      { method: "GET" }
    );
  },
};
