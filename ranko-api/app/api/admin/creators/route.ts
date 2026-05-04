import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { listCreatorsPendingVerification, verifyCreator } from "@/src/modules/admin/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const creators = await listCreatorsPendingVerification();
    return ok(creators);
  } catch (error) {
    return handleError(error, "Failed to fetch creators");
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
    return handleError(error, "Failed to verify creator");
  }
}