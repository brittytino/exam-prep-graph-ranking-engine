import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";
import { db } from "@/src/common/db";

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

    const [material] = await db`
      UPDATE creator_submissions 
      SET status = 'approved', updated_at = NOW()
      WHERE id = ${params.id}
      RETURNING *
    `;

    return ok(material);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}