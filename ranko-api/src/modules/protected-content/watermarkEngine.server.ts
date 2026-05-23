import crypto from "crypto";
import { env } from "@/src/config/env";
import type { ForensicWatermarkPayload } from "./protectedContentSchema";

// Lookup table for rough IP geolocation (simplified — production would use MaxMind)
function getIpRegion(ip: string): string {
  if (!ip || ip === "::1" || ip.startsWith("127.") || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return "LAN";
  }
  // In production: integrate MaxMind GeoIP2 or ip-api
  return "IN-TN"; // Default: Tamil Nadu, India for this deployment
}

function hashEmail(email: string): string {
  const hash = crypto.createHash("sha256").update(email.toLowerCase()).digest("hex");
  return hash.substring(0, 6).toUpperCase();
}

function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "NOPH";
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 5 ? digits.substring(0, 5) + "XXXXX" : "NOPH";
}

function generateNonce(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

/**
 * Generate a forensic watermark payload for a viewer session.
 * Each field is independently identifiable so even partial leaks can be traced.
 */
export function generateForensicWatermark(params: {
  userId: string;
  email: string;
  phone?: string | null;
  ip: string;
  sessionId: string;
}): ForensicWatermarkPayload {
  return {
    userId: params.userId.substring(0, 8).toUpperCase(),
    emailHash: hashEmail(params.email),
    phoneFragment: maskPhone(params.phone),
    ipRegion: getIpRegion(params.ip),
    sessionId: params.sessionId.substring(0, 8).toUpperCase(),
    timestamp: Date.now(),
    nonce: generateNonce(),
  };
}

/**
 * Render watermark as a human-readable string for canvas overlay.
 * Format optimized for camera-readability while appearing subtle to humans.
 */
export function renderWatermarkText(payload: ForensicWatermarkPayload): string[] {
  const date = new Date(payload.timestamp);
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return [
    `UID:${payload.userId} • ${payload.emailHash}`,
    `SID:${payload.sessionId} • ${payload.ipRegion}`,
    `${dateStr} • ${payload.nonce}`,
  ];
}

/**
 * Encrypt watermark payload for secure transmission (prevents client spoofing).
 */
export function encryptWatermarkPayload(payload: ForensicWatermarkPayload): string {
  const secret = "RANKO_WM_KEY_2025"; // In prod: use env.WATERMARK_SECRET
  const data = JSON.stringify(payload);
  const iv = crypto.randomBytes(16);
  const key = crypto.scryptSync(secret, "ranko-salt-v1", 32);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([cipher.update(data, "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypt watermark payload (for admin forensic investigation).
 */
export function decryptWatermarkPayload(encrypted: string): ForensicWatermarkPayload | null {
  try {
    const secret = "RANKO_WM_KEY_2025";
    const [ivHex, dataHex] = encrypted.split(":");
    if (!ivHex || !dataHex) return null;
    const iv = Buffer.from(ivHex, "hex");
    const key = crypto.scryptSync(secret, "ranko-salt-v1", 32);
    const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]);
    return JSON.parse(decrypted.toString("utf8")) as ForensicWatermarkPayload;
  } catch {
    return null;
  }
}

/**
 * Attempt to resolve a leaked watermark fragment back to a user.
 * Used by admin forensic investigation tool.
 */
export function matchWatermarkFragment(partial: string, payload: ForensicWatermarkPayload): boolean {
  const upper = partial.toUpperCase().trim();
  return (
    payload.userId.includes(upper) ||
    payload.emailHash.includes(upper) ||
    payload.sessionId.includes(upper) ||
    payload.nonce.includes(upper)
  );
}
