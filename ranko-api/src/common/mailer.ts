import nodemailer from 'nodemailer';
import { env } from '@/src/config/env';
import { Redacted } from "effect";

export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false, // use STARTTLS
  auth: {
    user: env.SMTP_USER,
    pass: Redacted.value(env.SMTP_PASS),
  },
});

export async function sendOtpEmail(email: string, otp: string) {
  const mailOptions = {
    from: env.SMTP_FROM,
    to: email,
    subject: `Ranko - Your OTP is ${otp}`,
    text: `Your One-Time Password (OTP) for Ranko is: ${otp}. It will expire in ${env.OTP_EXPIRES_MINUTES} minutes.`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #3b82f6;">Ranko Login</h2>
        <p>Use the following code to sign in to your account:</p>
        <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 14px;">This code will expire in ${env.OTP_EXPIRES_MINUTES} minutes. If you didn't request this code, please ignore this email.</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}
