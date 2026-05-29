import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getIntelligenceDashboardEffect } from "@/src/modules/intelligence/intelligenceService.server";
import { Effect } from "effect";
import { handleError, ok } from "@/src/common/http";

import { DatabaseLive } from "@/src/common/prisma.server";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const runnable = Effect.provide(getIntelligenceDashboardEffect(session.sub), DatabaseLive);
    const data = await Effect.runPromise(runnable);

    return ok(data);
  } catch (error) {
    return handleError(error, "Failed to fetch intelligence dashboard data");
  }
}
