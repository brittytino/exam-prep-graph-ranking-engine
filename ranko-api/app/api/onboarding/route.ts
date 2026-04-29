import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { z } from "zod";

const schema = z.object({
  examIds: z.array(z.string().uuid()),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { examIds } = schema.parse(body);

    await db.begin(async sql => {
      // Clear old targets
      await sql`DELETE FROM user_target_exams WHERE user_id = ${session.sub}`;
      
      // Insert new targets
      const rows = examIds.map(id => ({ user_id: session.sub, exam_id: id }));
      if (rows.length > 0) {
        await sql`INSERT INTO user_target_exams ${db(rows)}`;
      }
    });

    return NextResponse.json({ success: true, message: "Onboarding complete" });
  } catch (error: any) {
    console.error("Onboarding Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
