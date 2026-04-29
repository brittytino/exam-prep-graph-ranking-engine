import { NextRequest } from "next/server";
import { ok, fail } from "@/src/common/http";
import { supabaseAdmin } from "@/src/common/supabase-admin";

/**
 * POST /api/onboarding/select-exam
 * Saves a user's target exam selection during onboarding.
 * Uses Service Role to bypass RLS and ensure the user row exists first.
 *
 * Body: { exam_id: string }
 * Auth: Bearer <supabase_access_token>
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Validate bearer token
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

    if (!token) {
      return fail("Missing bearer token", 401);
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.getUser(token);

    if (authError || !authData.user) {
      return fail("Invalid or expired token", 401);
    }

    const supaUser = authData.user;
    const userId = supaUser.id;
    const email = supaUser.email;

    if (!email) {
      return fail("User has no email", 400);
    }

    // 2. Parse body
    const body = await request.json().catch(() => null);
    const examId = body?.exam_id;

    if (!examId || typeof examId !== "string") {
      return fail("exam_id is required", 400);
    }

    // 3. Verify exam exists and is active
    const { data: exam, error: examError } = await supabaseAdmin
      .from("exams")
      .select("id")
      .eq("id", examId)
      .eq("is_active", true)
      .single();

    if (examError || !exam) {
      return fail("Invalid or inactive exam", 400);
    }

    // 4. Ensure user row exists in public.users (handles cases where
    //    the auth trigger didn't fire or user predates the trigger)
    const { error: userUpsertError } = await supabaseAdmin
      .from("users")
      .upsert(
        {
          id: userId,
          email,
          full_name:
            supaUser.user_metadata?.full_name ??
            supaUser.user_metadata?.name ??
            null,
          google_sub:
            supaUser.app_metadata?.provider === "google"
              ? supaUser.user_metadata?.sub
              : null,
          role: "student",
        },
        { onConflict: "id" }
      );

    if (userUpsertError) {
      console.error("User upsert failed:", userUpsertError.message);
      return fail("Failed to sync user record", 500);
    }

    // 5. Ensure profiles row exists too
    const { error: profileUpsertError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name:
            supaUser.user_metadata?.full_name ??
            supaUser.user_metadata?.name ??
            null,
          role: "student",
        },
        { onConflict: "id" }
      );

    if (profileUpsertError) {
      // Non-fatal — profiles table may not exist in all setups
      console.warn("Profile upsert warning:", profileUpsertError.message);
    }

    // 6. Save exam selection (upsert to handle re-selection)
    const { error: examSaveError } = await supabaseAdmin
      .from("user_target_exams")
      .upsert(
        { user_id: userId, exam_id: examId },
        { onConflict: "user_id,exam_id" }
      );

    if (examSaveError) {
      console.error("Exam selection save failed:", examSaveError.message);
      return fail("Failed to save exam selection: " + examSaveError.message, 500);
    }

    return ok({ message: "Exam selection saved", exam_id: examId });
  } catch (error) {
    console.error("Onboarding select-exam error:", error);
    return fail(
      error instanceof Error ? error.message : "Failed to save selection",
      500
    );
  }
}
