import crypto from 'node:crypto';
import { db } from '@/src/common/db';
import { signSession, type UserRole } from '@/src/common/auth';
import { env } from '@/src/config/env';
import { sendOtpEmail } from '@/src/common/mailer';

export interface SyncUserOpts {
  fullName?: string;
  googleSub?: string;
  profilePictureUrl?: string;
  targetExamIds?: string[];
}

/**
 * Upserts a user in the `users` table and optionally updates target exams.
 */
export async function syncUser(
  email: string,
  opts?: SyncUserOpts
) {
  const emailLower = email.toLowerCase();
  
  // Upsert user
  let [user] = await db`
    INSERT INTO users (
      email,
      full_name,
      google_sub,
      profile_picture_url
    ) VALUES (
      ${emailLower},
      ${opts?.fullName || null},
      ${opts?.googleSub || null},
      ${opts?.profilePictureUrl || null}
    )
    ON CONFLICT (email) DO UPDATE SET
      full_name = COALESCE(EXCLUDED.full_name, users.full_name),
      google_sub = COALESCE(EXCLUDED.google_sub, users.google_sub),
      profile_picture_url = COALESCE(EXCLUDED.profile_picture_url, users.profile_picture_url),
      updated_at = NOW()
    RETURNING id, email, role
  `;

  if (emailLower === env.ADMIN_MAIL.toLowerCase() && user.role !== 'admin') {
    [user] = await db`
      UPDATE users SET role = 'admin' WHERE id = ${user.id} RETURNING id, email, role
    `;
  }

  console.log(`[SYNC_USER] Final user state:`, { id: user.id, email: user.email, role: user.role });

  // Update target exams if provided
  if (opts?.targetExamIds && opts.targetExamIds.length > 0) {
    const examRows = opts.targetExamIds.map(examId => ({
      user_id: user.id,
      exam_id: examId
    }));

    await db`
      INSERT INTO user_target_exams ${db(examRows)}
      ON CONFLICT (user_id, exam_id) DO NOTHING
    `;
  }

  return user;
}

/**
 * Generates a 6-digit OTP, hashes it, stores it, and sends via email.
 */
export async function requestOtpLogin(email: string) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const codeHash = crypto.createHash('sha256').update(otp).digest('hex');
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRES_MINUTES * 60000);

  await db`
    INSERT INTO auth_otps (email, code_hash, expires_at)
    VALUES (${email.toLowerCase()}, ${codeHash}, ${expiresAt})
  `;

  await sendOtpEmail(email, otp);
}

/**
 * Verifies a numeric OTP and returns a signed JWT session.
 */
export async function verifyOtpLogin(
  email: string,
  otp: string,
  targetExamIds: string[] = []
) {
  const emailLower = email.toLowerCase();
  const codeHash = crypto.createHash('sha256').update(otp).digest('hex');

  const [otpRow] = await db`
    SELECT id, expires_at
    FROM auth_otps
    WHERE email = ${emailLower}
      AND code_hash = ${codeHash}
      AND consumed_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `;

  if (!otpRow) throw new Error("Invalid or already used OTP");
  if (new Date(otpRow.expires_at) < new Date()) throw new Error("OTP expired");

  // Consume OTP
  await db`
    UPDATE auth_otps
    SET consumed_at = NOW()
    WHERE id = ${otpRow.id}
  `;

  // Sync user
  const user = await syncUser(emailLower, { targetExamIds });

  // Sign session
  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { token, user };
}

/**
 * Validates a Google ID token and returns a signed JWT session.
 */
export async function loginWithGoogle(
  idToken: string,
  targetExamIds: string[] = []
) {
  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
    { method: 'GET', cache: 'no-store' }
  );

  if (!response.ok) throw new Error("Invalid Google token");

  const payload = await response.json() as {
    email: string;
    email_verified: string;
    name: string;
    sub: string;
    picture?: string;
    aud: string;
    iss: string;
    exp: string;
  };

  const issuerOk = payload.iss === 'accounts.google.com' || payload.iss === 'https://accounts.google.com';
  if (payload.aud !== env.GOOGLE_CLIENT_ID || payload.email_verified !== 'true' || !issuerOk) {
    throw new Error("Invalid Google payload authentication");
  }

  if (Number(payload.exp) * 1000 < Date.now()) {
    throw new Error("Google token expired");
  }

  // Sync user
  const user = await syncUser(payload.email, {
    fullName: payload.name,
    googleSub: payload.sub,
    profilePictureUrl: payload.picture,
    targetExamIds
  });

  // Sign session
  const token = await signSession({
    sub: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  return { token, user };
}
