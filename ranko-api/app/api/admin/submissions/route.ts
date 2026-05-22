import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { queueSearchReindex } from "@/src/modules/queue/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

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
    return handleError(error, "Unauthorized");
  }
}

const approveSchema = z.object({
  submissionId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
});

interface CreatorSubmissionRow {
  id: string;
  creator_id: string;
  topic_id: string;
  title_ta: string;
  title_en: string | null;
  kind: string;
  cloudinary_public_id: string;
  file_hash: string | null;
  language_mode: string;
  price_paise: number;
  is_premium: boolean;
  status: string;
  review_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: Date | null;
  material_id?: string | null;
  published_material_id?: string | null;
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const body = await request.json();
    const { submissionId, action, reason } = approveSchema.parse(body);

    const result = await db.begin(async sql => {
      const [submission] = await (sql`
        SELECT * FROM creator_submissions WHERE id = ${submissionId}
      ` as Promise<CreatorSubmissionRow[]>);
      if (!submission) throw new Error("Submission not found");

      const newStatus = action === "approve" ? "published" : "rejected";
      await sql`
        UPDATE creator_submissions
        SET status = ${newStatus}, reviewed_by = ${session.sub}, reviewed_at = NOW(), review_notes = ${reason || null}
        WHERE id = ${submissionId}
      `;

      const materialId = submission.material_id || submission.published_material_id;
      if (action === "approve" && materialId) {
        await sql`
          UPDATE materials SET status = 'published' WHERE id = ${materialId}
        `;
        await queueSearchReindex("material", materialId);
      }

      return { submissionId, action, status: newStatus };
    });

    return ok(result);
  } catch (error) {
    return handleError(error, "Validation error");
  }
}
