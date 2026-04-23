import crypto from "crypto";
import nodemailer from "nodemailer";
import { signSession, type UserRole } from "@/src/common/auth";
import { supabaseAdmin } from "@/src/common/supabase-admin";
import { env } from "@/src/config/env";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

function hashOtp(code: string) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function generateOtp() {
  return `${crypto.randomInt(100000, 999999)}`;
}

async function mapTargetExams(userId: string, examIds: string[]) {
  if (!examIds.length) {
    return;
  }

  const rows = examIds.map((examId) => ({ user_id: userId, exam_id: examId }));
  await supabaseAdmin.from("user_target_exams").upsert(rows, { onConflict: "user_id,exam_id" });
}

export async function requestOtpLogin(email: string) {
  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRES_MINUTES * 60 * 1000).toISOString();

  await supabaseAdmin.from("auth_otps").insert({
    email,
    code_hash: hashOtp(otp),
    expires_at: expiresAt
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: "Ranko Login OTP",
    html: `<p>Your Ranko OTP is <b>${otp}</b>. It expires in ${env.OTP_EXPIRES_MINUTES} minutes.</p>`
  });
}

export async function verifyOtpLogin(email: string, otp: string, targetExamIds: string[] = []) {
  const { data: otpRow } = await supabaseAdmin
    .from("auth_otps")
    .select("id, code_hash, expires_at, consumed_at")
    .eq("email", email)
    .is("consumed_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!otpRow) {
    throw new Error("OTP not found");
  }

  if (new Date(otpRow.expires_at).getTime() < Date.now()) {
    throw new Error("OTP expired");
  }

  if (otpRow.code_hash !== hashOtp(otp)) {
    throw new Error("Invalid OTP");
  }

  const { data: user } = await supabaseAdmin
    .from("users")
    .upsert(
      {
        email,
        role: "student"
      },
      { onConflict: "email" }
    )
    .select("id, email, role")
    .single();

  if (!user) {
    throw new Error("Unable to create user");
  }

  await mapTargetExams(user.id, targetExamIds);

  await supabaseAdmin
    .from("auth_otps")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", otpRow.id);

  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole
  });

  return {
    token,
    user
  };
}

export async function loginWithGoogleIdToken(idToken: string, targetExamIds: string[] = []) {
  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
    { method: "GET", cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Invalid Google token");
  }

  const payload = (await response.json()) as {
    aud: string;
    iss?: string;
    exp?: string;
    email?: string;
    email_verified?: string;
    name?: string;
    sub?: string;
  };

  const issuerOk = payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com";
  const tokenExpiryEpoch = payload.exp ? Number(payload.exp) : 0;
  const tokenNotExpired = Number.isFinite(tokenExpiryEpoch) && tokenExpiryEpoch * 1000 > Date.now();

  if (
    payload.aud !== env.GOOGLE_CLIENT_ID ||
    payload.email_verified !== "true" ||
    !payload.email ||
    !issuerOk ||
    !tokenNotExpired
  ) {
    throw new Error("Invalid Google payload");
  }

  const { data: user } = await supabaseAdmin
    .from("users")
    .upsert(
      {
        email: payload.email,
        full_name: payload.name ?? null,
        google_sub: payload.sub ?? null,
        role: "student"
      },
      { onConflict: "email" }
    )
    .select("id, email, role")
    .single();

  if (!user) {
    throw new Error("Unable to create user");
  }

  await mapTargetExams(user.id, targetExamIds);

  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole
  });

  return {
    token,
    user
  };
}
