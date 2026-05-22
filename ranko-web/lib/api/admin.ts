import { fetchApi } from "./client";
import { z } from "zod";
import {
  ListUsersQuerySchema,
  UpdateUserRoleSchema,
  CreateExamSchema,
  CreateSubjectSchema,
  CreateTopicSchema,
  CreatorVerificationSchema,
} from "../schemas/admin";

export const adminApi = {
  getSystemStats: async () => {
    return fetchApi("/api/admin/stats", z.any(), { method: "GET" });
  },
  
  listUsers: async (params?: z.infer<typeof ListUsersQuerySchema>) => {
    const search = new URLSearchParams();
    if (params?.page) search.set("page", params.page.toString());
    if (params?.limit) search.set("limit", params.limit.toString());
    if (params?.search) search.set("search", params.search);
    const queryString = search.toString() ? `?${search.toString()}` : "";
    return fetchApi(`/api/admin/users${queryString}`, z.any(), { method: "GET" });
  },

  updateUserRole: async (params: z.infer<typeof UpdateUserRoleSchema>) => {
    return fetchApi("/api/admin/users/role", z.any(), {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  listExams: async () => {
    return fetchApi("/api/admin/exams", z.any(), { method: "GET" });
  },

  createExam: async (params: z.infer<typeof CreateExamSchema>) => {
    return fetchApi("/api/admin/exams", z.any(), {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  listQuestions: async (examId?: string, topicId?: string) => {
    const search = new URLSearchParams();
    if (examId) search.set("examId", examId);
    if (topicId) search.set("topicId", topicId);
    const queryString = search.toString() ? `?${search.toString()}` : "";
    return fetchApi(`/api/admin/questions${queryString}`, z.any(), { method: "GET" });
  },

  listPendingCreators: async () => {
    return fetchApi("/api/admin/creators/pending", z.any(), { method: "GET" });
  },

  verifyCreator: async (params: z.infer<typeof CreatorVerificationSchema>) => {
    return fetchApi(`/api/admin/creators/verify`, z.any(), {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  listCreatorSubmissions: async (status?: string) => {
    const queryString = status ? `?status=${status}` : "";
    return fetchApi(`/api/admin/submissions${queryString}`, z.any(), { method: "GET" });
  },

  approveCreatorSubmission: async (submissionId: string, reviewNotes?: string) => {
    return fetchApi(`/api/admin/submissions/${submissionId}/approve`, z.any(), {
      method: "POST",
      body: JSON.stringify({ reviewNotes }),
    });
  }
};
