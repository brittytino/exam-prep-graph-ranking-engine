import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { handleHeartbeat } from "@/src/modules/integrity/integrityController";
import { Effect } from "effect";
import { ok, handleError } from "@/src/common/http";

import { DatabaseLive } from "@/src/common/prisma.server";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();

    const result = await Effect.runPromise(
      Effect.provide(handleHeartbeat(session.sub, body), DatabaseLive)
    );
    
    return ok(result);
  } catch (error) {
    return handleError(error, "Heartbeat failed");
  }
}
