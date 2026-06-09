import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "20", 10);

    // Return scheduled report summaries from recent activity log aggregations
    const reports = await db`
      SELECT 
        DATE_TRUNC('day', created_at)::date as report_date,
        COUNT(*) as total_events,
        COUNT(DISTINCT user_id) as unique_users,
        array_agg(DISTINCT module) filter (where module is not null) as modules
      FROM activity_logs
      GROUP BY DATE_TRUNC('day', created_at)::date
      ORDER BY report_date DESC
      LIMIT ${limit}
    `;

    const formatted = reports.map((r: any) => ({
      id: r.report_date,
      name: `Daily Activity Report — ${new Date(r.report_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`,
      type: 'Daily Activity',
      format: 'JSON',
      status: 'Completed',
      frequency: 'Daily',
      date: r.report_date,
      totalEvents: Number(r.total_events),
      uniqueUsers: Number(r.unique_users),
      modules: r.modules || [],
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
}

