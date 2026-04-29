import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { z } from "zod";

const schema = z.object({
  materialId: z.string().uuid().optional(),
  violationType: z.string(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    const { materialId, violationType, metadata } = schema.parse(body);

    await db`
      INSERT INTO integrity_violations (user_id, material_id, violation_type, metadata_json)
      VALUES (${session.sub}, ${materialId || null}, ${violationType}, ${JSON.stringify(metadata || {})})
    `;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Integrity Violation Log Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
