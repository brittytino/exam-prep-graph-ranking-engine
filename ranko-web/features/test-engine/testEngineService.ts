import { Effect, Schedule, Duration } from "effect";
import { request } from "../../lib/effect/ApiClient";
import {
  GetSessionResponseSchema,
  SyncAnswerResponseSchema,
  SubmitTestRequestSchema,
  SubmitTestResponseSchema,
} from "./testEngineSchema";

export const testEngineService = {
  getSession: (sessionId: string) => {
    return request(`/api/tests/session/${sessionId}`, GetSessionResponseSchema, {
      method: "GET",
    });
  },

  syncAnswer: (sessionId: string, questionId: string, index: number | null) => {
    // We add a retry policy for resilience during short network drops
    const req = request(`/api/tests/session/${sessionId}/sync`, SyncAnswerResponseSchema, {
      method: "POST",
      body: JSON.stringify({ questionId, index }),
    });
    
    return Effect.retry(
      req,
      Schedule.exponential(Duration.seconds(1)).pipe(
        Schedule.intersect(Schedule.recurs(3))
      )
    );
  },

  submitTest: (params: import("./testEngineSchema").SubmitTestRequest) => {
    const req = request("/api/tests/session/submit", SubmitTestResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
    
    return Effect.retry(
      req,
      Schedule.exponential(Duration.seconds(1)).pipe(
        Schedule.intersect(Schedule.recurs(3))
      )
    );
  },

  heartbeat: (sessionId: string) => {
    // Fire and forget
    return request(`/api/tests/session/${sessionId}/heartbeat`, SyncAnswerResponseSchema, {
      method: "POST",
    });
  },
};
