import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { DashboardDataResponseSchema } from "./dashboardSchema";

export const dashboardService = {
  getDashboardData: (examId?: string) => {
    const query = examId ? `?examId=${examId}` : "";
    return request(
      `/api/dashboard${query}`,
      DashboardDataResponseSchema,
      { method: "GET" }
    );
  },
};
