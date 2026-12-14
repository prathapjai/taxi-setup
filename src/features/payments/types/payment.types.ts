export type VerifyPaymentInput = {
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
};

export type RazorpayResponse = { razorpay_payment_id?: string; razorpay_order_id?: string; razorpay_signature?: string };
export type RazorpayCtor = new (opts: Record<string, unknown>) => { open(): void; on(event: string, cb: (r: unknown) => void): void };
