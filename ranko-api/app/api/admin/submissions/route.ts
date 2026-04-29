import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { queueSearchReindex } from "@/src/modules/queue/service";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const submissions = await db`
      SELECT cs.*, u.email, u.full_name, m.title_en, m.title_ta
      FROM creator_submissions cs
      JOIN users u ON u.id = cs.user_id
      LEFT JOIN materials m ON m.id = cs.material_id
      WHERE cs.status = 'review'
      ORDER BY cs.created_at ASC
      LIMIT 50
    `;
    return ok(submissions);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("List Submissions Error:", error);
    return fail("Failed to fetch submissions", 500);
  }
}

const approveSchema = z.object({
  submissionId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const body = await request.json();
    const { submissionId, action, reason } = approveSchema.parse(body);

    const result = await db.begin(async sql => {
      const [submission] = await sql`
        SELECT * FROM creator_submissions WHERE id = ${submissionId}
      `;
      if (!submission) throw new Error("Submission not found");

      const newStatus = action === "approve" ? "published" : "rejected";
      await sql`
        UPDATE creator_submissions
        SET status = ${newStatus}, reviewed_by = ${session.sub}, reviewed_at = NOW(), review_notes = ${reason || null}
        WHERE id = ${submissionId}
      `;

      if (action === "approve" && submission.material_id) {
        await sql`
          UPDATE materials SET status = 'published' WHERE id = ${submission.material_id}
        `;
        await queueSearchReindex("material", submission.material_id);
      }

      return { submissionId, action, status: newStatus };
    });

    return ok(result);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Moderate Submission Error:", error);
    return fail("Failed to moderate submission", 500);
  }
}
