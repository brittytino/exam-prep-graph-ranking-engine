import { fetchApi } from "./client";
import { z } from "zod";
import {
  GenerateTestRequestSchema,
  GenerateTestResponseSchema,
  GetSessionResponseSchema,
  SyncAnswerResponseSchema,
  HeartbeatResponseSchema,
  SubmitTestRequestSchema,
  SubmitTestResponseSchema,
} from "../schemas/tests";

export const testsApi = {
  getAvailableTests: async () => {
    return fetchApi("/api/tests/available", z.any(), {
      method: "GET",
    });
  },
  generateSession: async (params: z.infer<typeof GenerateTestRequestSchema>) => {
    return fetchApi("/api/tests/generate", GenerateTestResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  getSession: async (sessionId: string) => {
    return fetchApi(`/api/tests/${sessionId}`, GetSessionResponseSchema, {
      method: "GET",
    });
  },

  syncAnswer: async (sessionId: string, questionId: string, selectedIndex: number | null) => {
    return fetchApi(`/api/tests/${sessionId}/sync`, SyncAnswerResponseSchema, {
      method: "POST",
      body: JSON.stringify({ questionId, selectedIndex }),
    });
  },

  heartbeat: async (sessionId: string) => {
    return fetchApi(`/api/tests/${sessionId}/heartbeat`, HeartbeatResponseSchema, {
      method: "POST",
    });
  },

  submitTest: async (params: z.infer<typeof SubmitTestRequestSchema>) => {
    return fetchApi("/api/tests/submit", SubmitTestResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },
};
