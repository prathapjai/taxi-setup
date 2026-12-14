import { num, pick, str } from "@/shared/utils/pick";

/** What the Razorpay checkout needs, from POST /bookings/{reference}/payments. */
export type RazorpayOrder = { orderId: string | null; keyId: string | null; amount: number | null; currency: string };

export function readOrder(data: unknown): RazorpayOrder {
  const keyEnv = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null;
  return {
    orderId: str(pick(data, ["razorpayOrderId", "orderId", "order.id", "gatewayOrderId", "providerOrderId"])),
    keyId: str(pick(data, ["razorpayKeyId", "keyId", "key", "publicKey", "razorpayKey"])) ?? keyEnv,
    amount: num(pick(data, ["amountInPaise", "amountPaise", "order.amount", "amount"])),
    currency: str(pick(data, ["currency", "order.currency"])) ?? "INR",
  };
}
