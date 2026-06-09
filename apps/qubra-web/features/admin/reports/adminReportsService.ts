import { Effect } from "effect";
import { request } from "../../../lib/effect/ApiClient";
import { AdminReportsResponseSchema } from "./adminReportsSchema";

export const adminReportsService = {
  getReports: () => {
    return request(
      `/api/admin/reports`,
      AdminReportsResponseSchema,
      { method: "GET" }
    ).pipe(
      Effect.catchAll(() => Effect.succeed({
        reportsOverviewData: [],
        formatData: [],
        customReports: [],
      }))
    );
  },
};
