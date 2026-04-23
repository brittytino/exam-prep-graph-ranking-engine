import { razorpayClient, verifyRazorpayWebhook } from "@/src/common/razorpay";
import { publishQueueEvent } from "@/src/common/rabbitmq";
import { supabaseAdmin } from "@/src/common/supabase-admin";
import { creditCreatorEarning } from "@/src/modules/creator-economy/service";

export async function createPaymentOrder(input: {
  userId: string;
  itemType: "material" | "test_pack" | "subscription";
  itemId: string;
  amountPaise: number;
  currency?: string;
}) {
  const order = await razorpayClient.orders.create({
    amount: input.amountPaise,
    currency: input.currency ?? "INR",
    receipt: `ranko_${input.userId.slice(0, 8)}_${Date.now()}`,
    notes: {
      user_id: input.userId,
      item_type: input.itemType,
      item_id: input.itemId
    }
  });

  const { data, error } = await supabaseAdmin
    .from("transactions")
    .insert({
      user_id: input.userId,
      provider: "razorpay",
      provider_order_id: order.id,
      item_type: input.itemType,
      item_id: input.itemId,
      amount_paise: input.amountPaise,
      currency: order.currency,
      status: "created",
      metadata_json: order
    })
    .select("id,provider_order_id,amount_paise,currency,status")
    .single();

  if (error) {
    throw error;
  }

  return {
    order,
    transaction: data
  };
}

export async function processRazorpayWebhook(rawBody: string, signature: string | null) {
  const isValid = verifyRazorpayWebhook(rawBody, signature);
  if (!isValid) {
    throw new Error("Invalid webhook signature");
  }

  const event = JSON.parse(rawBody) as {
    event: string;
    payload?: {
      payment?: {
        entity?: {
          id: string;
          order_id: string;
          status: string;
          amount: number;
          currency: string;
          notes?: {
            user_id?: string;
            item_type?: "material" | "test_pack" | "subscription";
            item_id?: string;
          };
          created_at?: number;
        };
      };
    };
  };

  if (event.event !== "payment.captured") {
    return { ignored: true };
  }

  const payment = event.payload?.payment?.entity;
  if (!payment) {
    throw new Error("Invalid payment payload");
  }

  const { data: tx } = await supabaseAdmin
    .from("transactions")
    .select("id,user_id,item_type,item_id,status,provider_payment_id")
    .eq("provider_order_id", payment.order_id)
    .maybeSingle();

  if (!tx) {
    throw new Error("Transaction not found");
  }

  // Webhooks may be delivered multiple times; avoid duplicate side effects.
  if (tx.status === "paid" || tx.provider_payment_id === payment.id) {
    return { processed: true, duplicate: true };
  }

  await supabaseAdmin
    .from("transactions")
    .update({
      provider_payment_id: payment.id,
      status: "paid",
      paid_at: new Date().toISOString(),
      metadata_json: payment
    })
    .eq("id", tx.id);

  const purchasePayload = {
    user_id: tx.user_id,
    item_type: tx.item_type,
    item_id: tx.item_id,
    transaction_id: tx.id,
    status: "paid"
  };

  if (tx.item_type === "subscription") {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await supabaseAdmin.from("subscriptions").upsert({
      user_id: tx.user_id,
      plan_id: tx.item_id,
      transaction_id: tx.id,
      status: "active",
      starts_at: new Date().toISOString(),
      expires_at: expiresAt
    });
  } else {
    await supabaseAdmin.from("purchases").upsert(purchasePayload, {
      onConflict: "user_id,item_type,item_id,status"
    });

    if (tx.item_type === "material") {
      await creditCreatorEarning({
        purchaseId: tx.id,
        materialId: tx.item_id,
        grossAmountPaise: payment.amount
      });
    }
  }

  await publishQueueEvent("payment.completed", {
    transactionId: tx.id,
    userId: tx.user_id,
    itemType: tx.item_type,
    itemId: tx.item_id
  });

  return { processed: true };
}
