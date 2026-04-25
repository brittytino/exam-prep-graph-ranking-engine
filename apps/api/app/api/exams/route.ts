import { ok, fail } from "@/src/common/http";
import { supabaseAdmin } from "@/src/common/supabase-admin";

/**
 * GET /api/exams
 * Public endpoint to list all active exams for onboarding.
 * No authentication required.
 */
export async function GET() {
  try {
    const { data: exams, error } = await supabaseAdmin
      .from("exams")
      .select("id, code, name_ta, name_en, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return ok(exams || []);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch exams", 500);
  }
}
