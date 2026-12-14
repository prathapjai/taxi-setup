// lib/config.ts: payment mode is a SETTING, not hard-coded (spec Part 3).
// Set in .env.local:  NEXT_PUBLIC_PAYMENT_MODE=FULL | ADVANCE   NEXT_PUBLIC_ADVANCE_PERCENT=25
export type PaymentMode = "FULL" | "ADVANCE";

const pct = Number(process.env.NEXT_PUBLIC_ADVANCE_PERCENT);

export const paymentConfig = {
  /** Spec: full online payment is the recommended launch mode. */
  mode: (process.env.NEXT_PUBLIC_PAYMENT_MODE === "ADVANCE" ? "ADVANCE" : "FULL") as PaymentMode,
  /** Spec: the advance percentage is configuration-driven. */
  advancePercent: Number.isFinite(pct) && pct > 0 && pct < 100 ? pct : 25,
  /**
   * true  = show the DEMO payment gateway (no money moves; has a "Simulate failure" button).
   * false = hide it. Set NEXT_PUBLIC_DEMO_PAYMENTS=false on the live site until real Razorpay is connected.
   */
  demoPayments: process.env.NEXT_PUBLIC_DEMO_PAYMENTS !== "false",
};

/** What the booking page pre-selects. */
export const defaultPaymentOption: "part" | "full" = paymentConfig.mode === "ADVANCE" ? "part" : "full";
