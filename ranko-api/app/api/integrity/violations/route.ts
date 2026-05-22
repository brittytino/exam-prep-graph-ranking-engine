import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";import { logIntegrityViolation } from "@/src/modules/integrity/service";

const schema = z.object({
  materialId: z.string().uuid().optional(),
  type: z.enum(["screenshot", "screen_recording", "backgrounded", "rooted_device", "unknown"]),
  metadata: z.record(z.string(), z.unknown()).optional()
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const body = schema.parse(await request.json());
    const row = await logIntegrityViolation({
      userId: session.sub,
      materialId: body.materialId ?? null,
      type: body.type,
      ...(body.metadata !== undefined ? { metadata: body.metadata } : {})
    });
    return ok(row, 201);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}