import { db } from "@/src/common/db";

export async function createCoupon(data: {
  code: string;
  discountPercent: number;
  maxDiscount?: number | null | undefined;
  usageLimit?: number | null | undefined;
  expiresAt?: Date | null | undefined;
  isActive?: boolean | undefined;
}) {
  return db`
    INSERT INTO coupons (code, discount_percent, max_discount, usage_limit, expires_at, is_active)
    VALUES (${data.code}, ${data.discountPercent}, ${data.maxDiscount ?? null}, ${data.usageLimit ?? null}, ${data.expiresAt ?? null}, ${data.isActive ?? true})
    RETURNING *
  `;
}

export async function listCoupons() {
  return db`
    SELECT * FROM coupons
    ORDER BY created_at DESC
  `;
}

export async function getCoupon(id: string) {
  return db`
    SELECT * FROM coupons WHERE id = ${id}
  `;
}

export async function getCouponByCode(code: string) {
  return db`
    SELECT * FROM coupons WHERE code = ${code}
  `;
}

export async function updateCoupon(id: string, data: {
  discountPercent?: number | undefined;
  maxDiscount?: number | null | undefined;
  usageLimit?: number | null | undefined;
  expiresAt?: Date | null | undefined;
  isActive?: boolean | undefined;
}) {
  const updates: string[] = [];
  const values: any[] = [];
  
  if (data.discountPercent !== undefined) {
    updates.push(`discount_percent = $${values.length + 1}`);
    values.push(data.discountPercent);
  }
  if (data.maxDiscount !== undefined) {
    updates.push(`max_discount = $${values.length + 1}`);
    values.push(data.maxDiscount);
  }
  if (data.usageLimit !== undefined) {
    updates.push(`usage_limit = $${values.length + 1}`);
    values.push(data.usageLimit);
  }
  if (data.expiresAt !== undefined) {
    updates.push(`expires_at = $${values.length + 1}`);
    values.push(data.expiresAt);
  }
  if (data.isActive !== undefined) {
    updates.push(`is_active = $${values.length + 1}`);
    values.push(data.isActive);
  }

  if (updates.length === 0) return null;

  values.push(id);
  const query = `
    UPDATE coupons
    SET ${updates.join(", ")}, updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
  `;

  return db.unsafe(query, ...values);
}

export async function deleteCoupon(id: string) {
  return db`
    DELETE FROM coupons WHERE id = ${id} RETURNING *
  `;
}
