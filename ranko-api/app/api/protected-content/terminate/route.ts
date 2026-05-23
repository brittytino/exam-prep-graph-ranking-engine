import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { terminateSession } from "@/src/modules/protected-content/protectedContentService.server";
import { ok, handleError } from "@/src/common/http";
import { z } from "zod";

const TerminateDto = z.object({ sessionToken: z.string() });

export async function POST(request: NextRequest) {
  try {
    await requireSession(request).catch(() => null);

    const body = await request.json();
    const dto = TerminateDto.safeParse(body);
    if (!dto.success) return ok({ terminated: false });

    await terminateSession(dto.data.sessionToken);
    return ok({ terminated: true });
  } catch (error) {
    return handleError(error, "Failed to terminate session");
  }
}
