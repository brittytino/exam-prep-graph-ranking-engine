import { request } from "../../../lib/effect/ApiClient";
import { SystemStatsSchema } from "./adminDashboardSchema";

export const adminDashboardService = {
  getSystemStats: () => {
    return request("/api/admin/stats", SystemStatsSchema, {
      method: "GET",
    });
  },
};
