import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);

    const [activeUsersRow, testsTakenRow, pendingModerationRow, earningsRows] = await Promise.all([
      db`SELECT COUNT(*)::int as count FROM users WHERE is_active = true`,
      db`SELECT COUNT(*)::int as count FROM test_attempts`,
      db`SELECT COUNT(*)::int as count FROM creator_submissions WHERE status = 'review'`,
      db`SELECT platform_amount_paise FROM creator_earnings`
    ]);

    const activeUsers = activeUsersRow[0]?.count || 0;
    const testsTaken = testsTakenRow[0]?.count || 0;
    const pendingModeration = pendingModerationRow[0]?.count || 0;

    const totalPaise = earningsRows.reduce((acc, row) => acc + (row.platform_amount_paise || 0), 0);
    const revenueLakhs = (totalPaise / 100 / 100000).toFixed(2);

    const recentFlags = await db`
      SELECT id, material_id, violation_type, created_at 
      FROM integrity_violations 
      ORDER BY created_at DESC 
      LIMIT 5
    `;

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
    return fail(error instanceof Error ? error.message : "Unable to fetch admin overview", 400);
  }
}
