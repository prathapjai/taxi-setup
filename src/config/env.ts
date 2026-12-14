// config/env.ts: settings read from .env.local. Only NEXT_PUBLIC_* values (safe for the browser) live here;
// server secrets such as GOCABXI_API_URL are read only in lib/api/server-client.ts.
//
// Payment mode is a SETTING, not hard-coded (spec Part 3):
//   NEXT_PUBLIC_PAYMENT_MODE=FULL | ADVANCE   NEXT_PUBLIC_ADVANCE_PERCENT=25   NEXT_PUBLIC_DEMO_PAYMENTS=true|false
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

/** true = the booking form only offers cities the API returns (no built-in fallback list). */
export const REQUIRE_API_CITIES = process.env.NEXT_PUBLIC_REQUIRE_API_CITIES === "true";
