import { db } from "@/src/common/db";
import { getRazorpayClient } from "@/src/common/razorpay";
import crypto from "crypto";
import { env } from "@/src/config/env";

export async function createOrder(userId: string, itemType: 'material' | 'plan', itemId: string) {
  let amount = 0;
  let currency = 'INR';

  if (itemType === 'material') {
    const [material] = await db`SELECT price_paise FROM materials WHERE id = ${itemId}`;
    if (!material) throw new Error("Material not found");
    amount = material.price_paise;
  } else {
    const [plan] = await db`SELECT amount_paise FROM pricing_plans WHERE id = ${itemId}`;
    if (!plan) throw new Error("Plan not found");
    amount = plan.amount_paise;
  }

  if (amount <= 0) throw new Error("Invalid amount");

  const razorpayClient = getRazorpayClient();
  const order = await razorpayClient.orders.create({
    amount,
    currency,
    receipt: `receipt_${Date.now()}`,
    notes: { userId, itemType, itemId }
  });

  await db`
    INSERT INTO transactions (
      user_id, provider, provider_order_id, item_type, item_id, amount_paise, currency, status
    ) VALUES (
      ${userId}, 'razorpay', ${order.id}, ${itemType}, ${itemId}, ${amount}, ${currency}, 'created'
    )
  `;

  return order;
}

export async function verifyPayment(
  userId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) {
  const body = razorpayOrderId + "|" + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expectedSignature !== razorpaySignature) {
    throw new Error("Invalid payment signature");
  }

  return db.begin(async sql => {
    // 1. Update transaction
    const [tx] = await sql`
      UPDATE transactions
      SET status = 'paid', provider_payment_id = ${razorpayPaymentId}, paid_at = NOW()
      WHERE provider_order_id = ${razorpayOrderId} AND user_id = ${userId}
      RETURNING *
    `;

    if (!tx) throw new Error("Transaction not found");

    // 2. Create purchase or subscription (idempotent)
    if (tx.item_type === 'material') {
      await sql`
        INSERT INTO purchases (user_id, item_type, item_id, transaction_id, status)
        VALUES (${userId}, 'material', ${tx.item_id}, ${tx.id}, 'paid')
        ON CONFLICT (user_id, item_type, item_id, status) DO NOTHING
      `;

      // Split revenue if it's a material from a creator
      const [material] = await sql`SELECT creator_id FROM materials WHERE id = ${tx.item_id}`;
      if (material?.creator_id) {
        const creatorAmount = Math.floor((tx.amount_paise * env.CREATOR_REVENUE_SPLIT_BPS) / 10000);
        const platformAmount = tx.amount_paise - creatorAmount;

        await sql`
          INSERT INTO creator_earnings (
            creator_user_id, purchase_id, material_id, gross_amount_paise, creator_amount_paise, platform_amount_paise
          ) VALUES (
            ${material.creator_id}, ${tx.id}, ${tx.item_id}, ${tx.amount_paise}, ${creatorAmount}, ${platformAmount}
          )
          ON CONFLICT (creator_user_id, material_id, purchase_id) DO NOTHING
        `;
      }
    } else if (tx.item_type === 'plan') {
      const [plan] = await sql`SELECT duration_days FROM pricing_plans WHERE id = ${tx.item_id}`;
      const startsAt = new Date();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (plan?.duration_days || 30));

      await sql`
        INSERT INTO subscriptions (user_id, plan_id, transaction_id, status, starts_at, expires_at)
        VALUES (${userId}, ${tx.item_id}, ${tx.id}, 'active', ${startsAt}, ${expiresAt})
        ON CONFLICT (transaction_id) DO NOTHING
      `;
    }

    return tx;
  });
}
