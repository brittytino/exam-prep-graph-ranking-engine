import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { completeDailySession } from "@/src/modules/daily-engine/service";
import { z } from "zod";

const schema = z.object({
  sessionId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { sessionId } = schema.parse(body);

    const updated = await completeDailySession(session.sub, sessionId);

    return NextResponse.json({ success: true, session: updated });
  } catch (error: unknown) {
    console.error("Daily Completion Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    const status = msg === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
