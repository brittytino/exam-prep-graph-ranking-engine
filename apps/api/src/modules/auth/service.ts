import { signSession, type UserRole } from "@/src/common/auth";
import { supabaseAdmin } from "@/src/common/supabase-admin";
import { env } from "@/src/config/env";

/**
 * Syncs a verified Supabase Auth user into our public `users` table.
 * Called after every successful auth event (magic link, Google OAuth).
 */
export async function syncSupabaseUser(
  supabaseUserId: string,
  email: string,
  opts?: {
    fullName?: string;
    googleSub?: string;
    profilePictureUrl?: string;
    targetExamIds?: string[];
  }
) {
  const { data: user, error } = await supabaseAdmin
    .from("users")
    .upsert(
      {
        id: supabaseUserId,
        email,
        full_name: opts?.fullName ?? null,
        google_sub: opts?.googleSub ?? null,
        profile_picture_url: opts?.profilePictureUrl ?? null,
        role: "student" as UserRole,
      },
      { onConflict: "id" }
    )
    .select("id, email, role")
    .single();

  if (error || !user) {
    throw new Error("Unable to sync user: " + (error?.message ?? "unknown"));
  }

  if (opts?.targetExamIds?.length) {
    const rows = opts.targetExamIds.map((examId) => ({
      user_id: user.id,
      exam_id: examId,
    }));
    await supabaseAdmin
      .from("user_target_exams")
      .upsert(rows, { onConflict: "user_id,exam_id" });
  }

  return user;
}

/**
 * Initiates a magic-link email login via Supabase Auth.
 * Supabase sends the email — no SMTP config needed on our side.
 */
export async function requestOtpLogin(email: string) {
  const { error } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email: email.toLowerCase(),
    options: {
      redirectTo: `${env.APP_BASE_URL}/auth/callback`,
    },
  });

  if (error) throw new Error(error.message);
}

/**
 * Exchanges an auth code (from magic link / OAuth callback) for a session,
 * syncs user to our public table, and returns a signed Ranko session token.
 */
export async function exchangeCodeForSession(
  code: string,
  targetExamIds: string[] = []
) {
  const { data, error } = await supabaseAdmin.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    throw new Error(error?.message ?? "Invalid auth code");
  }

  const supaUser = data.user;
  
  // Generate profile picture URL for Google OAuth
  let profilePictureUrl: string | undefined;
  if (supaUser.app_metadata?.provider === "google") {
    const googleSub = supaUser.user_metadata?.sub;
    if (googleSub) {
      profilePictureUrl = `https://lh3.googleusercontent.com/a/${googleSub}?sz=200`;
    }
  }

  const user = await syncSupabaseUser(supaUser.id, supaUser.email!, {
    fullName: supaUser.user_metadata?.full_name,
    googleSub:
      supaUser.app_metadata?.provider === "google"
        ? supaUser.user_metadata?.sub
        : undefined,
    profilePictureUrl,
    targetExamIds,
  });

  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { token, user };
}

/**
 * Verifies a numeric OTP (legacy fallback for Flutter mobile).
 * Kept until Flutter migrates to magic link / Google Sign-In.
 */
export async function verifyOtpLogin(
  email: string,
  otp: string,
  targetExamIds: string[] = []
) {
  const { data: otpRow } = await supabaseAdmin
    .from("auth_otps")
    .select("id, code_hash, expires_at, consumed_at")
    .eq("email", email)
    .is("consumed_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!otpRow) throw new Error("OTP not found or already used");
  if (new Date(otpRow.expires_at).getTime() < Date.now()) throw new Error("OTP expired");

  const nodeCrypto = await import("node:crypto");
  const codeHash = nodeCrypto.createHash("sha256").update(otp).digest("hex");
  if (otpRow.code_hash !== codeHash) throw new Error("Invalid OTP");

  await supabaseAdmin
    .from("auth_otps")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", otpRow.id);

  // Ensure user exists in Supabase Auth
  let supaUserId: string | undefined;
  const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
  supaUserId = listData?.users.find((u) => u.email === email)?.id;

  if (!supaUserId) {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      email_confirm: true,
    });
    if (error) throw new Error(error.message);
    supaUserId = created.user.id;
  }

  const user = await syncSupabaseUser(supaUserId, email, { targetExamIds });

  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { token, user };
}

/**
 * Validates a Google ID token from the Flutter mobile app.
 */
export async function loginWithGoogleIdToken(
  idToken: string,
  targetExamIds: string[] = []
) {
  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
    { method: "GET", cache: "no-store" }
  );

  if (!response.ok) throw new Error("Invalid Google token");

  const payload = (await response.json()) as {
    aud: string;
    iss?: string;
    exp?: string;
    email?: string;
    email_verified?: string;
    name?: string;
    sub?: string;
  };

  const issuerOk =
    payload.iss === "accounts.google.com" ||
    payload.iss === "https://accounts.google.com";
  const tokenExpiryEpoch = payload.exp ? Number(payload.exp) : 0;
  const tokenNotExpired =
    Number.isFinite(tokenExpiryEpoch) && tokenExpiryEpoch * 1000 > Date.now();

  if (
    payload.aud !== env.GOOGLE_CLIENT_ID ||
    payload.email_verified !== "true" ||
    !payload.email ||
    !issuerOk ||
    !tokenNotExpired
  ) {
    throw new Error("Invalid Google payload");
  }

  let supaUserId: string | undefined;
  const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
  supaUserId = listData?.users.find((u) => u.email === payload.email)?.id;

  if (!supaUserId) {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: payload.email,
      email_confirm: true,
      user_metadata: { full_name: payload.name, sub: payload.sub },
      app_metadata: { provider: "google" },
    });
    if (error) throw new Error(error.message);
    supaUserId = created.user.id;
  }

  // Generate Google profile picture URL from sub claim
  const profilePictureUrl = payload.sub 
    ? `https://lh3.googleusercontent.com/a/${payload.sub}?sz=200`
    : undefined;

  const user = await syncSupabaseUser(supaUserId, payload.email, {
    fullName: payload.name,
    googleSub: payload.sub,
    profilePictureUrl,
    targetExamIds,
  });

  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { token, user };
}
