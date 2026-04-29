import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const [material] = await db`
      SELECT m.*, t.name_ta as topic_name_ta, t.name_en as topic_name_en
      FROM materials m
      JOIN topics t ON t.id = m.topic_id
      WHERE m.id = ${params.id} AND m.status = 'published'
      LIMIT 1
    `;

    if (!material) {
      return NextResponse.json({ success: false, error: "Material not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, material });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch material" }, { status: 500 });
  }
}
