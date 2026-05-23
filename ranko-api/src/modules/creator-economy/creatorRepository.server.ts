import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { DatabaseError } from "@/src/common/errors";

export const applyAsCreatorTx = (tx: Prisma.TransactionClient, userId: string, bio: string) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<any[]>`
        INSERT INTO creators (user_id, status, bio)
        VALUES (${userId}::UUID, 'pending', ${bio})
        ON CONFLICT (user_id) DO UPDATE SET
          bio = EXCLUDED.bio,
          status = 'pending',
          updated_at = NOW()
        RETURNING *
      `;
      return rows[0];
    },
    catch: (e) => new DatabaseError({ message: "Failed to apply as creator", details: e }),
  });

export const getCreatorStatusTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<{ id: string, status: string }[]>`SELECT id, status FROM creators WHERE user_id = ${userId}::UUID`;
      return rows[0] || null;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch creator status", details: e }),
  });

export const listCreatorSubmissionsTx = (tx: Prisma.TransactionClient, creatorId: string) =>
  Effect.tryPromise({
    try: async () => {
      return await tx.$queryRaw<any[]>`
        SELECT * FROM creator_submissions 
        WHERE creator_id = ${creatorId}::UUID 
        ORDER BY created_at DESC
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to list submissions", details: e }),
  });

import { SubmitMaterialType } from "./creatorSchema";

export const submitCreatorMaterialTx = (tx: Prisma.TransactionClient, creatorId: string, data: SubmitMaterialType) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<any[]>`
        INSERT INTO creator_submissions (
          creator_id, topic_id, title_ta, title_en, kind, cloudinary_public_id, language_mode, price_paise, is_premium, status
        ) VALUES (
          ${creatorId}::UUID, ${data.topicId}::UUID, ${data.titleTa}, ${data.titleEn}, ${data.kind}, 
          ${data.cloudinaryPublicId}, ${data.languageMode}, ${data.pricePaise || 0}, ${data.isPremium || false}, 'review'
        )
        RETURNING *
      `;
      return rows[0];
    },
    catch: (e) => new DatabaseError({ message: "Failed to submit material", details: e }),
  });

export const getCreatorEarningsSummaryTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<any[]>`
        SELECT 
          SUM(gross_amount_paise) as total_gross,
          SUM(creator_amount_paise) as total_earnings,
          COUNT(id) as total_sales
        FROM creator_earnings
        WHERE creator_user_id = ${userId}::UUID
      `;
      return rows[0] || null;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch earnings summary", details: e }),
  });

export const getRecentSalesTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      return await tx.$queryRaw<any[]>`
        SELECT ce.*, m.title_ta as material_title, u.full_name as buyer_name
        FROM creator_earnings ce
        JOIN materials m ON m.id = ce.material_id
        JOIN transactions t ON t.id = ce.purchase_id
        JOIN users u ON u.id = t.user_id
        WHERE ce.creator_user_id = ${userId}::UUID
        ORDER BY ce.created_at DESC
        LIMIT 20
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch recent sales", details: e }),
  });

export const getTotalWithdrawnTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<{ total: bigint | number | null }[]>`
        SELECT SUM(amount_paise) as total 
        FROM creator_withdrawals 
        WHERE creator_user_id = ${userId}::UUID AND status IN ('requested', 'approved', 'processing', 'paid')
      `;
      return Number(rows[0]?.total || 0);
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch total withdrawn", details: e }),
  });

export const requestWithdrawalTx = (tx: Prisma.TransactionClient, userId: string, amountPaise: number) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<any[]>`
        INSERT INTO creator_withdrawals (creator_user_id, amount_paise, status)
        VALUES (${userId}::UUID, ${amountPaise}, 'requested')
        RETURNING *
      `;
      return rows[0];
    },
    catch: (e) => new DatabaseError({ message: "Failed to request withdrawal", details: e }),
  });

export const getWithdrawalsTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const rows = await tx.$queryRaw<any[]>`
        SELECT * FROM creator_withdrawals WHERE creator_user_id = ${userId}::UUID ORDER BY created_at DESC
      `;
      return rows;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch withdrawals", details: e }),
  });
