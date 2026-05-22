import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, handleError, ok } from "@/src/common/http";
import { db } from "@/src/common/db";

interface CountRow {
  count: number;
}

interface EarningRow {
  platform_amount_paise: number;
}

interface FlagRow {
  id: string;
  material_id: string | null;
  violation_type: string;
  created_at: Date;
}

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);

    const [activeUsersRow, testsTakenRow, pendingModerationRow, earningsRows] = await Promise.all([
      db`SELECT COUNT(*)::int as count FROM users WHERE is_active = true` as Promise<CountRow[]>,
      db`SELECT COUNT(*)::int as count FROM test_attempts` as Promise<CountRow[]>,
      db`SELECT COUNT(*)::int as count FROM creator_submissions WHERE status = 'review'` as Promise<CountRow[]>,
      db`SELECT platform_amount_paise FROM creator_earnings` as Promise<EarningRow[]>
    ]);

    const activeUsers = activeUsersRow[0]?.count || 0;
    const testsTaken = testsTakenRow[0]?.count || 0;
    const pendingModeration = pendingModerationRow[0]?.count || 0;

    const totalPaise = earningsRows.reduce((acc, row) => acc + (row.platform_amount_paise || 0), 0);
    const revenueLakhs = (totalPaise / 100 / 100000).toFixed(2);

    const recentFlags = await (db`
      SELECT id, material_id, violation_type, created_at 
      FROM integrity_violations 
      ORDER BY created_at DESC 
      LIMIT 5
    ` as Promise<FlagRow[]>);

    const overview = {
      activeUsers,
      activeUsersDelta: 0,
      testsTaken,
      testsTakenDelta: 0,
      pendingModeration,
      revenueLakhs: parseFloat(revenueLakhs),
      revenueDelta: 0,
      recentFlags: recentFlags.map(flag => ({
        id: flag.id,
        type: flag.violation_type,
        reason: `Flagged on material: ${flag.material_id ?? 'Unknown'}`
      }))
    };

    return ok(overview);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}