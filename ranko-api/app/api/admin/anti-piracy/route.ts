import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getAntiPiracyReport, investigateLeakedWatermark } from "@/src/modules/protected-content/forensicTracking.server";
import { AntiPiracyQueryDto, ForensicResolveDto } from "@/src/modules/protected-content/protectedContentSchema";
import { ok, fail, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    // Admin only
    const prisma = (await import("@/src/common/prisma")).default;
    const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { role: true } });
    if (user?.role !== "admin") return fail("Forbidden", 403);

    const { searchParams } = request.nextUrl;
    const dto = AntiPiracyQueryDto.safeParse(Object.fromEntries(searchParams));
    if (!dto.success) return fail("Invalid query", 400);

    const report = await getAntiPiracyReport({
      page: dto.data.page,
      limit: dto.data.limit,
      ...(dto.data.severity != null ? { severity: dto.data.severity } : {}),
      ...(dto.data.eventType != null ? { eventType: dto.data.eventType } : {}),
      ...(dto.data.userId != null ? { userId: dto.data.userId } : {}),
    });
    return ok(report);
  } catch (error) {
    return handleError(error, "Failed to fetch anti-piracy report");
  }
}

// POST /api/admin/anti-piracy — forensic investigation (resolve leaked watermark)
export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const prisma = (await import("@/src/common/prisma")).default;
    const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { role: true } });
    if (user?.role !== "admin") return fail("Forbidden", 403);

    const body = await request.json();
    const dto = ForensicResolveDto.safeParse(body);
    if (!dto.success) return fail("Invalid request", 400);

    const result = await investigateLeakedWatermark(dto.data.partialWatermark);
    return ok(result);
  } catch (error) {
    return handleError(error, "Forensic investigation failed");
  }
}
