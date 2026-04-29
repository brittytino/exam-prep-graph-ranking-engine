import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { listCreatorsForAdmin, updateCreatorStatusForAdmin } from "@/src/modules/creator-economy/service";

const schema = z.object({
  creatorId: z.string().uuid(),
  status: z.enum(["verified", "rejected", "suspended"])
});

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return ok(await listCreatorsForAdmin());
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch creators", 403);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    const result = await updateCreatorStatusForAdmin({
      creatorId: body.creatorId,
      status: body.status,
      adminUserId: session.sub
    });
    return ok(result);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to update creator", 400);
  }
}
