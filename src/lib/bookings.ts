export type PaymentStatus = "pending" | "paid" | "failed";

export type StoredBooking = {
  reference: string; // GCX123456
  createdAt: number; // ms timestamp
  routeTitle: string;
  tripLabel: string;
  carName: string;
  pickupAt: string; // "2026-12-22T07:00" (local time)
  pickupLocation: string;
  dropLocation: string;
  total: number;
  /** Amount actually paid so far. */
  paidNow: number;
  /** Missing on older bookings, which count as paid. */
  paymentStatus?: PaymentStatus;
  /** Amount to pay at checkout (full, or the advance). */
  dueNow?: number;
  paidAt?: number;
  paymentId?: string;
  /** Set when the customer cancels (ms timestamp). */
  cancelledAt?: number;
  /** Amount refunded on cancellation, in rupees. */
  refund?: number;
  /** The OTP-verified customer (see customerId() in lib/auth.ts). Missing on older bookings, which stay visible to everyone. */
  mobile?: string;
  passengers?: number;
  instructions?: string;
  /** Filled by the backend only after a vendor accepts. Never invent this. */
  driver?: { name: string; phone: string; vehicleModel: string; vehicleNumber: string };
};

const KEY = "gocabxi:bookings";
const EVENT = "gocabxi:bookings-changed";
const MAX_SAVED = 20;

/** A sample reference anyone can try on the Track page. */
export const DEMO_REFERENCE = "GCX123456";
/** GCX + 6 digits (spec). The old GCB-2026-12345 format is still accepted so bookings saved earlier can be tracked. */
export const REFERENCE_PATTERN = /^(GCX\d{6}|GCB-\d{4}-\d{5})$/;

export const normalizeReference = (value: string) => value.replace(/\s+/g, "").toUpperCase();

/** "GCX123456" (GCX + 6 digits, as in the spec). Browser-only. Use a server-generated ID once there is a backend. */
export function newReference() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 900000;
  return `GCX${100000 + n}`;
}

/** Throws away anything in storage that doesn't look like a booking. */
function isBooking(x: unknown): x is StoredBooking {
  if (typeof x !== "object" || x === null) return false;
  const b = x as Record<string, unknown>;
  return (
    typeof b.reference === "string" &&
    typeof b.createdAt === "number" &&
    typeof b.routeTitle === "string" &&
    typeof b.tripLabel === "string" &&
    typeof b.carName === "string" &&
    typeof b.pickupAt === "string" &&
    typeof b.pickupLocation === "string" &&
    typeof b.dropLocation === "string" &&
    typeof b.total === "number" &&
    typeof b.paidNow === "number" &&
    (b.paymentStatus === undefined || b.paymentStatus === "pending" || b.paymentStatus === "paid" || b.paymentStatus === "failed") &&
    (b.dueNow === undefined || typeof b.dueNow === "number") &&
    (b.cancelledAt === undefined || typeof b.cancelledAt === "number") &&
    (b.refund === undefined || typeof b.refund === "number") &&
    (b.mobile === undefined || typeof b.mobile === "string") &&
    (b.passengers === undefined || typeof b.passengers === "number") &&
    (b.instructions === undefined || typeof b.instructions === "string")
  );
}

export function parseBookings(raw: string | null): StoredBooking[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? data.filter(isBooking) : [];
  } catch {
    return [];
  }
}

/** Merge new values into one saved booking. */
export function updateBooking(reference: string, patch: Partial<StoredBooking>) {
  try {
    const all = parseBookings(localStorage.getItem(KEY)).map((b) =>
      b.reference === reference ? { ...b, ...patch } : b,
    );
    localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Storage blocked: nothing to update.
  }
}

export const paymentStatusOf = (b: StoredBooking): PaymentStatus => b.paymentStatus ?? "paid";

/** DEMO ONLY. With real Razorpay, only the server's verified response may do this. */
export function markPaid(b: StoredBooking) {
  if (b.cancelledAt) return; // never take payment for a cancelled booking
  const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  updateBooking(b.reference, {
    paymentStatus: "paid",
    paidNow: b.dueNow ?? b.total,
    paidAt: Date.now(),
    paymentId: `pay_demo_${id}`,
  });
}

export const markPaymentFailed = (reference: string) => updateBooking(reference, { paymentStatus: "failed" });

/** Marks a saved booking as cancelled. Refund is worked out in lib/trips.ts. */
export function cancelBooking(reference: string, refund: number) {
  try {
    const all = parseBookings(localStorage.getItem(KEY)).map((b) =>
      b.reference === reference ? { ...b, cancelledAt: Date.now(), refund } : b,
    );
    localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Storage blocked: nothing to update.
  }
}

export function saveBooking(booking: StoredBooking) {
  try {
    const rest = parseBookings(localStorage.getItem(KEY)).filter((b) => b.reference !== booking.reference);
    localStorage.setItem(KEY, JSON.stringify([booking, ...rest].slice(0, MAX_SAVED)));
    window.dispatchEvent(new Event(EVENT)); // tells open pages to refresh
  } catch {
    // Storage can be blocked (private mode). The booking still works, it just can't be tracked later.
  }
}

/** Used by useSyncExternalStore in lib/use-bookings.ts */
export function subscribeBookings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function getBookingsSnapshot(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

/** ms timestamp → "2026-12-22T07:00" in the visitor's time zone. */
export function toLocalISO(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The sample booking: always picks up 90 minutes from "now". */
export function demoBooking(now: number): StoredBooking {
  return {
    reference: DEMO_REFERENCE,
    createdAt: now - 60 * 60_000,
    routeTitle: "Chennai → Coimbatore",
    tripLabel: "One way",
    carName: "Dzire, Etios",
    pickupAt: toLocalISO(now + 90 * 60_000),
    pickupLocation: "Chennai",
    dropLocation: "Coimbatore",
    total: 7742,
    paidNow: 1936,
  };
}

export function findBooking(bookings: StoredBooking[], reference: string, now: number) {
  if (reference === DEMO_REFERENCE) return demoBooking(now);
  return bookings.find((b) => b.reference === reference);
}