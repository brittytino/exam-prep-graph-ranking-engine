import { db } from "@/src/common/db";

interface CountRow {
  count: string | number;
}

interface SumRow {
  sum: string | number | null;
}

export async function createExam(data: { code: string, nameTa: string, nameEn: string, sortOrder: number }) {
  return db`
    INSERT INTO exams (code, name_ta, name_en, sort_order)
    VALUES (${data.code}, ${data.nameTa}, ${data.nameEn}, ${data.sortOrder})
    RETURNING *
  `;
}

export async function listCreatorsPendingVerification() {
  return db`
    SELECT c.*, u.email, u.full_name
    FROM creators c
    JOIN users u ON u.id = c.user_id
    WHERE c.status = 'pending'
    ORDER BY c.created_at ASC
  `;
}

export async function verifyCreator(creatorId: string, status: 'verified' | 'rejected', adminId: string) {
  return db`
    UPDATE creators
    SET status = ${status}, verified_at = CASE WHEN ${status} = 'verified' THEN NOW() ELSE NULL END, verified_by = ${adminId}
    WHERE id = ${creatorId}
    RETURNING *
  `;
}

export async function getSystemStats() {
  const [userCount] = await (db`SELECT COUNT(*) FROM users` as Promise<CountRow[]>);
  const [examCount] = await (db`SELECT COUNT(*) FROM exams` as Promise<CountRow[]>);
  const [materialCount] = await (db`SELECT COUNT(*) FROM materials` as Promise<CountRow[]>);
  const [revenue] = await (db`SELECT SUM(amount_paise) FROM transactions WHERE status = 'paid'` as Promise<SumRow[]>);

  return {
    users: Number(userCount?.count ?? 0),
    exams: Number(examCount?.count ?? 0),
    materials: Number(materialCount?.count ?? 0),
    totalRevenuePaise: Number(revenue?.sum || 0)
  };
}

