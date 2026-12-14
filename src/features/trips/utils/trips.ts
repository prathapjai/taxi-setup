import { FREE_CANCELLATION_HOURS, GST_RATE } from "@/config/addons";
import { cancelBooking, paymentStatusOf, type StoredBooking } from "@/features/trips/utils/bookings";
import type { ChipTone } from "@/components/common/Chip";

const HOUR = 3_600_000;
export const TRIP_LENGTH_MS = 3 * HOUR; // demo: a trip is treated as finished 3 hrs after pickup

export type TripStatus =
  | "payment_pending"
  | "payment_failed"
  | "payment_expired"
  | "finding"
  | "completed"
  | "cancelled";
export type TripTab = "upcoming" | "completed" | "cancelled";

export const pickupMs = (b: StoredBooking) => new Date(b.pickupAt).getTime();

/** "22 Dec 2026, 7:00 am" — the one pickup format used on every customer page. */
export const formatPickup = (at: string | number) =>
  new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/**
 * Vendor-led rule: we never show a driver before a vendor accepts.
 * With no backend yet, a paid upcoming trip is always "Finding your service provider...".
 * An unpaid booking whose pickup time has passed is "expired" (it can no longer be paid for).
 */
export function getTripStatus(b: StoredBooking, now: number): TripStatus {
  if (b.cancelledAt) return "cancelled";
  const pay = paymentStatusOf(b);
  if (pay !== "paid") {
    if (now >= pickupMs(b)) return "payment_expired";
    return pay === "failed" ? "payment_failed" : "payment_pending";
  }
  return now > pickupMs(b) + TRIP_LENGTH_MS ? "completed" : "finding";
}

export const statusLabel: Record<TripStatus, string> = {
  payment_pending: "Payment pending",
  payment_failed: "Payment failed",
  payment_expired: "Expired",
  finding: "Finding your service provider...",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** Which global chip class each status uses (see globals.css). */
/** The <Chip> tone for each status. */
export const statusChip: Record<TripStatus, ChipTone> = {
  payment_pending: "highlight",
  payment_failed: "danger",
  payment_expired: "muted",
  finding: "highlight",
  completed: "soft",
  cancelled: "muted",
};

/** Expired (never paid) bookings sit with the cancelled ones. */
export const tabOf = (s: TripStatus): TripTab =>
  s === "completed" ? "completed" : s === "cancelled" || s === "payment_expired" ? "cancelled" : "upcoming";

/** Trips the customer can still cancel. */
export const isOpen = (s: TripStatus) => tabOf(s) === "upcoming";

export const needsPayment = (s: TripStatus) => s === "payment_pending" || s === "payment_failed";

/**
 * Free cancellation up to FREE_CANCELLATION_HOURS before pickup = full refund of what was PAID.
 * Always call this with the current time (Date.now()) at the moment of cancelling.
 */
export function getRefund(b: StoredBooking, now: number) {
  const hoursLeft = (pickupMs(b) - now) / HOUR;
  const insideWindow = hoursLeft >= FREE_CANCELLATION_HOURS;
  return { paid: b.paidNow, insideWindow, amount: insideWindow ? b.paidNow : 0, hoursLeft };
}

/**
 * Cancels a booking and records the refund, worked out at THIS moment (not from the page clock,
 * which can be up to 30 s old). Returns the refunded amount. Use from a click handler.
 */
export function cancelNow(b: StoredBooking): number {
  const { amount } = getRefund(b, Date.now());
  cancelBooking(b.reference, amount);
  return amount;
}

/** The booking total is GST-inclusive; split it back into fare and GST (same maths as the invoice). */
export function getFareBreakup(total: number) {
  const fare = Math.round(total / (1 + GST_RATE));
  return { fare, gst: total - fare };
}

/** When free cancellation ends (ms timestamp). */
export const freeCancellationEndsAt = (b: StoredBooking) => pickupMs(b) - FREE_CANCELLATION_HOURS * HOUR;

export function countByTab(statuses: TripStatus[]): Record<TripTab, number> {
  const out: Record<TripTab, number> = { upcoming: 0, completed: 0, cancelled: 0 };
  for (const s of statuses) out[tabOf(s)]++;
  return out;
}
