import { db } from "@/src/common/db";

export async function processCreatorPayout(withdrawalId: string, adminId: string) {
  // 1. Get the withdrawal details
  const wRows = await db`
    SELECT w.*, c.bank_account_encrypted, c.ifsc, c.user_id 
    FROM creator_withdrawals w
    JOIN creators c ON c.id = w.creator_id
    WHERE w.id = ${withdrawalId}
  ` as any[];
  const withdrawal = wRows[0];
  
  if (!withdrawal) throw new Error("Withdrawal request not found");
  if (withdrawal.status !== "approved") throw new Error("Withdrawal is not in 'approved' status");

  // In a real production system, here we would integrate with RazorpayX or Stripe Connect
  // to execute the payout to the creator's bank account.
  // const payoutResult = await razorpayX.payouts.create({...});
  
  const simulatedPayoutId = `pout_${Math.random().toString(36).substr(2, 9)}`;

  // 2. Update withdrawal status
  await db`
    UPDATE creator_withdrawals
    SET status = 'paid', provider_payout_id = ${simulatedPayoutId}, updated_at = NOW()
    WHERE id = ${withdrawal.id}
  `;

  return { success: true, payoutId: simulatedPayoutId };
}

export async function listPendingWithdrawals() {
  return db`
    SELECT w.*, u.email, u.full_name as user_name
    FROM creator_withdrawals w
    JOIN creators c ON c.id = w.creator_id
    JOIN users u ON u.id = c.user_id
    WHERE w.status = 'requested' OR w.status = 'approved'
    ORDER BY w.created_at ASC
  `;
}
