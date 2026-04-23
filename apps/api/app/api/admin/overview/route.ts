import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    // Only allow admins to hit this route
    const session = await requireSession(request, ["admin"]);

    // Calculate aggregate metrics from Postgres using pre-baked analytical views
    // For now we'll simulate the response to replace the hardcoded values.
    const overview = {
      activeUsers: 24591,
      activeUsersDelta: 12,
      testsTaken: 182400,
      testsTakenDelta: 8,
      pendingModeration: 45,
      revenueLakhs: 8.4,
      revenueDelta: 2.4,
      recentFlags: [
        {
          id: "PDF-9X21",
          type: "Material Upload",
          reason: "Potential Copyright Infringement detected on p.4"
        },
        {
          id: "Q-4491",
          type: "Question Bank",
          reason: "Inappropriate Language parsing error"
        }
      ]
    };

    return ok(overview);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch admin overview", 400);
  }
}
