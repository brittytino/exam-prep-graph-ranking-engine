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

  // Initialize Razorpay payouts (using basic fetch to ensure compatibility with RazorpayX APIs)
  const auth = Buffer.from(`${process.env["RAZORPAY_KEY_ID"]}:${process.env["RAZORPAY_KEY_SECRET"]}`).toString('base64');
  
  // Note: in a real app, bank_account_encrypted would be decrypted here.
  // For this MVP, we assume it's stored plain or we have a decrypt function.
  // We will assume it's the raw account number for the purpose of the API.
  const accountNumber = withdrawal.bank_account_encrypted;
  
  // 1. Create Contact
  const contactRes = await fetch('https://api.razorpay.com/v1/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${auth}` },
    body: JSON.stringify({
      name: `Creator ${withdrawal.creator_id}`,
      reference_id: withdrawal.creator_id,
      type: "vendor"
    })
  });
  const contact = await contactRes.json();
  if (!contact.id) throw new Error(`Failed to create Razorpay contact: ${JSON.stringify(contact)}`);

  // 2. Create Fund Account
  const fundRes = await fetch('https://api.razorpay.com/v1/fund_accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${auth}` },
    body: JSON.stringify({
      contact_id: contact.id,
      account_type: "bank_account",
      bank_account: {
        name: `Creator ${withdrawal.creator_id}`,
        ifsc: withdrawal.ifsc,
        account_number: accountNumber
      }
    })
  });
  const fundAcc = await fundRes.json();
  if (!fundAcc.id) throw new Error(`Failed to create fund account: ${JSON.stringify(fundAcc)}`);

  // 3. Create Payout
  const payoutRes = await fetch('https://api.razorpay.com/v1/payouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${auth}` },
    body: JSON.stringify({
      account_number: process.env["RAZORPAYX_ACCOUNT_NUMBER"] || "7878780080316316", // Demo account from razorpay docs
      fund_account_id: fundAcc.id,
      amount: withdrawal.amount_paise,
      currency: "INR",
      mode: "IMPS",
      purpose: "payout",
      queue_if_low_balance: true,
      reference_id: withdrawal.id
    })
  });
  const payout = await payoutRes.json();
  if (!payout.id) throw new Error(`Failed to create payout: ${JSON.stringify(payout)}`);

  // 4. Update withdrawal status
  await db`
    UPDATE creator_withdrawals
    SET status = 'paid', provider_payout_id = ${payout.id}, updated_at = NOW()
    WHERE id = ${withdrawal.id}
  `;

  return { success: true, payoutId: payout.id };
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
