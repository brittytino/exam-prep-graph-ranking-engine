import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { logIntegrityViolation } from "@/src/modules/integrity/service";
import { assertRateLimit } from "@/src/common/rate-limit";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

const schema = z.object({
  type: z.enum(["screenshot", "screen_recording", "tab_switch", "app_background", "rooted_device", "rapid_answer"]),
  sessionId: z.string().uuid().optional(),
  details: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    await assertRateLimit(`violation:${ip}`, 30, 60);

    const body = await request.json();
    const { type, sessionId, details } = schema.parse(body);

    await logIntegrityViolation({
      userId: session.sub,
      type,
      sessionId: sessionId || null,
      details: details || null,
    });

    return ok({ logged: true });
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Too many requests") return fail("Too many violations logged", 429);
    console.error("Integrity Violation Error:", error);
    return fail("Failed to log violation", 500);
  }
}
