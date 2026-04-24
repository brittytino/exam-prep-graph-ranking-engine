import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { supabaseAdmin } from "@/src/common/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);

    const [{ count: activeUsers }, { count: testsTaken }, { count: pendingModeration }, { data: earnings }] = await Promise.all([
      supabaseAdmin.from("users").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabaseAdmin.from("test_attempts").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("creator_submissions").select("id", { count: "exact", head: true }).eq("status", "review"),
      supabaseAdmin.from("creator_earnings").select("platform_amount_paise")
    ]);

    const totalPaise = (earnings ?? []).reduce((acc, row) => acc + (row.platform_amount_paise || 0), 0);
    const revenueLakhs = (totalPaise / 100 / 100000).toFixed(2);

    const { data: recentFlags } = await supabaseAdmin
      .from("integrity_violations")
      .select("id, material_id, violation_type, created_at")
      .order("created_at", { ascending: false })
      .limit(5);

    const overview = {
      activeUsers: activeUsers ?? 0,
      activeUsersDelta: 0,
      testsTaken: testsTaken ?? 0,
      testsTakenDelta: 0,
      pendingModeration: pendingModeration ?? 0,
      revenueLakhs: parseFloat(revenueLakhs),
      revenueDelta: 0,
      recentFlags: (recentFlags ?? []).map(flag => ({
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
