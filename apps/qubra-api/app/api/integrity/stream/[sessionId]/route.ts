import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { handleSSEStream } from "@/src/modules/integrity/integrityController";
import { handleError } from "@/src/common/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await requireSession(request);
    const { sessionId } = await params;
    
    if (!sessionId) {
      return new Response("Missing sessionId", { status: 400 });
    }

    const stream = handleSSEStream(session.sub, sessionId);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    return handleError(error, "Stream connection failed");
  }
}
