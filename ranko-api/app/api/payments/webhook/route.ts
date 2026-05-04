import { NextRequest } from "next/server";
import { verifyRazorpayWebhook } from "@/src/common/razorpay";
import { db } from "@/src/common/db";
import { env } from "@/src/config/env";
import { queueNotification } from "@/src/modules/queue/service";
import { fail, ok } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhook(rawBody, signature)) {
      return fail("Invalid webhook signature", 400);
    }

    const body = JSON.parse(rawBody);
    const event = body.event;
    const payment = body.payload?.payment?.entity;

    if (!payment) {
      return ok({ received: true });
    }

    if (event === "payment.captured") {
      await db.begin(async (sql) => {
        const [tx] = await sql`
          SELECT * FROM transactions
          WHERE provider_order_id = ${payment.order_id} AND status = 'created'
          LIMIT 1
        `;

        if (!tx) return;

        await sql`
          UPDATE transactions
          SET status = 'paid', provider_payment_id = ${payment.id}, paid_at = NOW()
          WHERE id = ${tx.id}
        `;

        if (tx.item_type === "material") {
          await sql`
            INSERT INTO purchases (user_id, item_type, item_id, transaction_id, status)
            VALUES (${tx.user_id}, 'material', ${tx.item_id}, ${tx.id}, 'paid')
            ON CONFLICT (user_id, item_type, item_id, status) DO NOTHING
          `;

          const [material] = await sql`SELECT creator_id FROM materials WHERE id = ${tx.item_id}`;
          if (material?.creator_id) {
            const creatorAmount = Math.floor((tx.amount_paise * env.CREATOR_REVENUE_SPLIT_BPS) / 10000);
            const platformAmount = tx.amount_paise - creatorAmount;

            const [purchase] = await sql`SELECT id FROM purchases WHERE transaction_id = ${tx.id} LIMIT 1`;
            if (purchase) {
              await sql`
                INSERT INTO creator_earnings (
                  creator_user_id, purchase_id, material_id, gross_amount_paise, creator_amount_paise, platform_amount_paise
                ) VALUES (
                  ${material.creator_id}, ${purchase.id}, ${tx.item_id}, ${tx.amount_paise}, ${creatorAmount}, ${platformAmount}
                )
                ON CONFLICT (creator_user_id, material_id, purchase_id) DO NOTHING
              `;
            }
          }

          await queueNotification({
            userId: tx.user_id,
            kind: "payment-success",
            payload: { orderId: payment.order_id, amount: tx.amount_paise },
          });
        } else if (tx.item_type === "plan") {
          const [plan] = await sql`SELECT duration_days FROM pricing_plans WHERE id = ${tx.item_id}`;
          const startsAt = new Date();
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + (plan?.duration_days || 30));

          await sql`
            INSERT INTO subscriptions (user_id, plan_id, transaction_id, status, starts_at, expires_at)
            VALUES (${tx.user_id}, ${tx.item_id}, ${tx.id}, 'active', ${startsAt}, ${expiresAt})
            ON CONFLICT (transaction_id) DO NOTHING
          `;
        }
      });
    }

    if (event === "payment.failed") {
      await db`
        UPDATE transactions SET status = 'failed' WHERE provider_order_id = ${payment.order_id}
      `.catch(() => {});
    }

    return ok({ received: true });
  } catch (error) {
    console.error("Webhook Error:", error);
    return fail("Webhook processing failed", 500);
  }
}
