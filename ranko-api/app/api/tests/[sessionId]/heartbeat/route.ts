import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { ok, fail } from "@/src/common/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await requireSession(request);
    const { sessionId } = await params;

    const [testSession] = await db`
      SELECT * FROM test_sessions WHERE id = ${sessionId} AND user_id = ${session.sub}
    `;
    if (!testSession) return fail("Session not found", 404);

    await db`
      UPDATE test_sessions SET last_heartbeat = NOW() WHERE id = ${sessionId}
    `;

    return ok({ alive: true });
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Heartbeat Error:", error);
    return fail("Failed to send heartbeat", 500);
  }
}
