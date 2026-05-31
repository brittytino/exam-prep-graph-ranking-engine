import { withDb } from "@/src/common/prisma.server";
import { Prisma } from "@prisma/client";

// ─── Typed Input Interfaces ───────────────────────────────────────────────────

export interface TransactionLockRow {
  readonly id: string;
  readonly status: string;
  readonly item_type: string;
  readonly item_id: string;
  readonly amount_paise: number;
}

// ─── Repository Functions ─────────────────────────────────────────────────────

export const getMaterial = (id: string) =>
  withDb((db) => db.material.findUnique({
    where: { id, status: "published" },
    select: { id: true, pricePaise: true, isPremium: true, creatorId: true },
  }));

export const checkMaterialPurchased = (userId: string, itemId: string) =>
  withDb((db) => db.purchase.findFirst({
    where: { userId, itemType: "material", itemId, status: "paid" },
  }));

export const getPlan = (code: string) =>
  withDb((db) => db.pricingPlan.findFirst({
    where: { code, isActive: true },
    select: { id: true, amountPaise: true, code: true, durationDays: true, isTrial: true, trialDays: true, metadataJson: true, titleEn: true },
  }));

export const createTransaction = (data: Prisma.TransactionUncheckedCreateInput) =>
  withDb((db) => db.transaction.create({ data }));

export const getTransactionForUpdateTx = (
  tx: Prisma.TransactionClient,
  providerOrderId: string,
  userId: string
) =>
  tx.$queryRaw<TransactionLockRow[]>`
    SELECT id, status, item_type, item_id, amount_paise
    FROM transactions
    WHERE provider_order_id = ${providerOrderId}
      AND user_id = ${userId}::UUID
    FOR UPDATE
  `;

export const markTransactionPaidTx = (tx: Prisma.TransactionClient, id: string, providerPaymentId: string) =>
  tx.$executeRaw`
    UPDATE transactions
    SET status = 'paid',
        provider_payment_id = ${providerPaymentId},
        paid_at = NOW(),
        updated_at = NOW()
    WHERE id = ${id}::UUID
  `;

export const getTransactionByPaymentId = (providerPaymentId: string, userId: string) =>
  withDb((db) => db.transaction.findFirst({ where: { providerPaymentId, userId } }));

export const createMaterialPurchaseTx = (
  tx: Prisma.TransactionClient,
  userId: string,
  itemId: string,
  transactionId: string
) =>
  tx.$executeRaw`
    INSERT INTO purchases (user_id, item_type, item_id, transaction_id, status)
    VALUES (${userId}::UUID, 'material', ${itemId}::UUID, ${transactionId}::UUID, 'paid')
    ON CONFLICT (user_id, item_type, item_id, status) DO NOTHING
  `;

export const getMaterialCreatorTx = (tx: Prisma.TransactionClient, itemId: string) =>
  tx.$queryRaw<{ creator_id: string }[]>`SELECT creator_id FROM materials WHERE id = ${itemId}::UUID`;

export const createCreatorEarningsTx = (
  tx: Prisma.TransactionClient,
  creatorId: string,
  purchaseId: string,
  materialId: string,
  gross: number,
  creatorAmt: number,
  platformAmt: number
) =>
  tx.$executeRaw`
    INSERT INTO creator_earnings (
      creator_user_id, purchase_id, material_id, gross_amount_paise, creator_amount_paise, platform_amount_paise
    ) VALUES (
      ${creatorId}::UUID, ${purchaseId}::UUID, ${materialId}::UUID, ${gross}, ${creatorAmt}, ${platformAmt}
    )
    ON CONFLICT (creator_user_id, material_id, purchase_id) DO NOTHING
  `;

export const createSubscriptionTx = (tx: Prisma.TransactionClient, data: Prisma.SubscriptionUncheckedCreateInput) =>
  tx.subscription.create({ data });

export const getUserEmail = (userId: string) =>
  withDb((db) => db.user.findUnique({
    where: { id: userId },
    select: { email: true, fullName: true },
  }));
