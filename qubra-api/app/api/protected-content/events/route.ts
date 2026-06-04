import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { recordPiracyEvent } from "@/src/modules/protected-content/protectedContentService.server";
import { PiracyEventDto } from "@/src/modules/protected-content/protectedContentSchema";
import { handleError, ok } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    // Events are accepted even without a full auth check —
    // the session token itself is the proof of identity
    await requireSession(request).catch(() => null); // best-effort auth

    const body = await request.json();
    const dto = PiracyEventDto.safeParse(body);
    if (!dto.success) {
      // Silently accept invalid events (don't reveal schema to scrapers)
      return ok({ received: true });
    }

    const forwarded = request.headers.get("x-forwarded-for");
    const ipAddress = forwarded?.split(",")[0]?.trim() ?? "unknown";

    await recordPiracyEvent(dto.data, ipAddress);

    return ok({ received: true });
  } catch {
    // Always return 200 to prevent event blocking on client side
    return NextResponse.json({ received: true }, { status: 200 });
  }
}
