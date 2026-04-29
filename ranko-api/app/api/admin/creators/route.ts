import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listCreatorsPendingVerification, verifyCreator } from "@/src/modules/admin/service";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const creators = await listCreatorsPendingVerification();
    return ok(creators);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("List Creators Error:", error);
    return fail("Failed to fetch creators", 500);
  }
}

const verifySchema = z.object({
  creatorId: z.string().uuid(),
  status: z.enum(["verified", "rejected"]),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const body = await request.json();
    const { creatorId, status } = verifySchema.parse(body);

    const creator = await verifyCreator(creatorId, status, session.sub);
    return ok(creator);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Verify Creator Error:", error);
    return fail("Failed to verify creator", 500);
  }
}
