// config/env.ts: settings read from .env.local. Only NEXT_PUBLIC_* values (safe for the browser) live here;
// the server-only GOCABXI_API_URL is read in shared/api/server/server-client.ts (used by the /api routes not yet moved).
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

/**
 * The GoCabxi API that the BROWSER calls directly (auth today; the other features will follow).
 * Set NEXT_PUBLIC_GOCABXI_API_URL to point at another environment, e.g. a staging API.
 */
export const GOCABXI_API_BASE_URL = `${(process.env.NEXT_PUBLIC_GOCABXI_API_URL || "https://api.gocabxi.com").replace(/\/+$/, "")}/api/v1`;
