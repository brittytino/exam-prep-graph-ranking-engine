import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { ListExamsResponseSchema, UserTargetExamsResponseSchema, AcademicGraphResponseSchema } from "./academicSchema";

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

  getAcademicGraph: (examId?: string) => {
    const url = examId ? `/api/academic/graph?examId=${examId}` : "/api/academic/graph";
    return request(url, AcademicGraphResponseSchema as any, { method: "GET" });
  },
};
