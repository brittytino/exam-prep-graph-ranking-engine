import { db } from "@/src/common/db";

export async function logActivity(data: {
  userId?: string | null;
  action: string;
  module: string;
  metadata?: any;
  ipAddress?: string | null;
}) {
  return db`
    INSERT INTO activity_logs (user_id, action, module, metadata, ip_address)
    VALUES (${data.userId ?? null}, ${data.action}, ${data.module}, ${JSON.stringify(data.metadata ?? {})}, ${data.ipAddress ?? null})
    RETURNING *
  `;
}

export async function listActivityLogs(limit: number = 50, offset: number = 0) {
  return db`
    SELECT a.*, u.email as user_email
    FROM activity_logs a
    LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
}
