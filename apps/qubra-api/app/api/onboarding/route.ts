import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { z } from "zod";
import { handleError, ok } from "@/src/common/http";

const schema = z.object({
  examIds: z.array(z.string().uuid()),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { examIds } = schema.parse(body);

    await db.begin(async (sql) => {
      await sql`DELETE FROM user_target_exams WHERE user_id = ${session.sub}`;

      const rows = examIds.map((id) => ({ user_id: session.sub, exam_id: id }));
      if (rows.length > 0) {
        await sql`INSERT INTO user_target_exams ${db(rows)}`;
      }
    });

    return ok({ message: "Onboarding complete" });
  } catch (error) {
    return handleError(error, "Failed to complete onboarding");
  }
}
