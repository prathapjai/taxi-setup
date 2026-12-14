// shared/utils/format-currency.ts: money as text, in Indian rupees.

/** Live API amounts (may be missing): 1234 -> "₹1,234", null -> "-". Whole rupees only. */
export const rupees = (n: number | null | undefined) =>
  n === null || n === undefined
    ? "-"
    : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Demo fares (always a number): 1234 -> "₹1,234", 12.5 -> "₹12.5". */
export const formatINR = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
