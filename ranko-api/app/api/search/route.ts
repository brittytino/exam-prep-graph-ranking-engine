import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get('q') || '';
    
    // Fallback to PostgreSQL ILIKE if Elasticsearch is not configured
    // This ensures search works even in minimal dev setup
    const materials = await db`
      SELECT * FROM materials 
      WHERE (title_ta ILIKE ${'%' + query + '%'} OR title_en ILIKE ${'%' + query + '%'})
        AND status = 'published'
      LIMIT 20
    `;

    return NextResponse.json({ success: true, materials });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Search failed" }, { status: 500 });
  }
}
