import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { approveCreatorSubmission } from "@/src/modules/creator-economy/service";

const schema = z.object({
  reviewNotes: z.string().optional()
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request, ["admin"]);
    const params = await context.params;
    const body = schema.parse(await request.json());

    const material = await approveCreatorSubmission({
      adminUserId: session.sub,
      submissionId: params.id,
      reviewNotes: body.reviewNotes
    });

    return ok(material);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to approve submission", 400);
  }
}
