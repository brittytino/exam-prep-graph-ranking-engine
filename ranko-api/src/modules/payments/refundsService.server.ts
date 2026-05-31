import { db } from "@/src/common/db";
import { getRazorpayClient } from "@/src/common/razorpay";

export async function processRefund(transactionId: string, reason?: string) {
  // 1. Get the transaction details
  const txs = await db`
    SELECT * FROM transactions WHERE id = ${transactionId}
  ` as any[];
  const tx = txs[0];
  
  if (!tx) throw new Error("Transaction not found");
  if (tx.status === "refunded") throw new Error("Already refunded");
  if (tx.status !== "paid") throw new Error("Transaction is not paid");
  if (!tx.provider_payment_id) throw new Error("No provider payment ID attached");
  if (tx.provider !== "razorpay") throw new Error("Only Razorpay refunds are supported currently");

  const razorpay = getRazorpayClient();

  // 2. Issue the refund via Razorpay API
  const refund = await razorpay.payments.refund(tx.provider_payment_id, {
    amount: tx.amount_paise,
    notes: {
      transactionId: tx.id,
      reason: reason ?? "Admin initiated refund"
    }
  });

  // 3. Update transaction status
  await db`
    UPDATE transactions 
    SET status = 'refunded', updated_at = NOW() 
    WHERE id = ${tx.id}
  `;

  // 4. Update the related purchase or subscription status
  if (tx.item_type === "plan") {
    await db`
      UPDATE subscriptions
      SET status = 'cancelled', cancelled_at = NOW()
      WHERE transaction_id = ${tx.id}
    `;
  } else if (tx.item_type === "material") {
    await db`
      UPDATE purchases
      SET status = 'refunded'
      WHERE transaction_id = ${tx.id}
    `;
    
    // Reverse creator earning if exists
    await db`
      DELETE FROM creator_earnings
      WHERE purchase_id = (SELECT id FROM purchases WHERE transaction_id = ${tx.id} LIMIT 1)
    `;
  }

  // 5. Log Wallet Refund if it was a top-up
  if (tx.item_type === "wallet_topup") {
    // A wallet refund implies debiting the wallet. We skip implementing full double-entry for wallet refunds here for simplicity
  }

  return refund;
}
