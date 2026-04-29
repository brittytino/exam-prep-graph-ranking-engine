import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { getRedis } from "@/src/common/redis";
import { getMaterialAccessLink } from "@/src/modules/media/service";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession(request);
    const { id: materialId } = await params;

    const result = await getMaterialAccessLink(session.sub, materialId);
    return ok(result);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    if (error.message.includes("not found")) return fail(error.message, 404);
    if (error.message.includes("purchase") || error.message.includes("access")) return fail(error.message, 402);
    console.error("Media Access Error:", error);
    return fail("Failed to generate access link", 500);
  }
}
