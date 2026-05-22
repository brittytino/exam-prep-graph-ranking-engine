import { z } from "zod";
import { fetchApi } from "./client";
import { ListExamsResponseSchema, ExamSchema } from "../schemas/academic";

export const academicApi = {
  listExams: async () => {
    return fetchApi("/api/exams", ListExamsResponseSchema, {
      method: "GET",
    });
  },
  getUserTargetExams: async () => {
    return fetchApi("/api/user/target-exams", z.object({ exams: z.array(ExamSchema) }), {
      method: "GET",
    });
  },
};
