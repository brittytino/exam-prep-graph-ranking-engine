import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getSystemStatsEffect } from "@/src/modules/admin/adminService.server";
import { Effect } from "effect";
import { DatabaseLive } from "@/src/common/prisma.server";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ['admin']);
    const stats = await Effect.runPromise(
      getSystemStatsEffect().pipe(Effect.provide(DatabaseLive))
    );
    return NextResponse.json({ success: true, stats });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    const status = msg === "Unauthorized" || msg === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
