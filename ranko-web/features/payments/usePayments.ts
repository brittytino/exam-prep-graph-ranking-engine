import { useState } from "react";
import { Effect } from "effect";
import { paymentsService } from "./paymentsService";
import { CreateOrderDto } from "./paymentsSchema";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function usePayments() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const checkout = async (params: CreateOrderDto, onSuccess?: () => void) => {
    setIsProcessing(true);
    setError(null);
    try {
      // 1. Create Order on backend using Effect
      const order = await Effect.runPromise(paymentsService.createOrder(params));
      
      // 2. Load Razorpay script if not loaded
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      // 3. Open Razorpay Checkout
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Ranko",
        description: "Ranko Payment",
        order_id: order.orderId,
        handler: async function (response: any) {
          try {
            // 4. Verify Payment on backend using Effect
            const verifyRes = await Effect.runPromise(
              paymentsService.verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              })
            );

            if (verifyRes.success) {
              if (onSuccess) onSuccess();
            } else {
              setError(new Error(verifyRes.message || "Payment verification failed"));
            }
          } catch (err) {
            console.error("Verification error", err);
            setError(err instanceof Error ? err : new Error(String(err)));
          }
        },
        theme: {
          color: "#2563EB",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        console.error("Payment failed", response.error);
        setError(new Error(response.error.description || "Payment failed"));
      });
      rzp.open();
    } catch (err) {
      console.error("Checkout failed", err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsProcessing(false);
    }
  };

  return { checkout, isProcessing, error };
}
