import { fetchApi } from "./client";
import { DashboardDataResponseSchema } from "../schemas/dashboard";

export const dashboardApi = {
  getDashboardData: async (examId?: string) => {
    const query = examId ? `?examId=${examId}` : "";
    return fetchApi(`/api/dashboard${query}`, DashboardDataResponseSchema, {
      method: "GET",
    });
  },
};
