import { request } from "../../lib/effect/ApiClient";
import { ApproveSubmissionResponseSchema, ListSubmissionsResponseSchema } from "./creatorSubmissionsSchema";

export const creatorSubmissionsService = {
  listSubmissions: (status?: string) => {
    const queryString = status ? `?status=${status}` : "";
    return request(`/api/admin/submissions${queryString}`, ListSubmissionsResponseSchema, {
      method: "GET",
    });
  },

  approveSubmission: (submissionId: string, reviewNotes?: string) => {
    return request(`/api/admin/submissions/${submissionId}/approve`, ApproveSubmissionResponseSchema, {
      method: "POST",
      body: JSON.stringify({ reviewNotes }),
    });
  },
};
