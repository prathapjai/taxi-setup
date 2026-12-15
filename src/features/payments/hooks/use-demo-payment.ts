"use client";

import { markPaid, markPaymentFailed, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { useNow, useStoredBookings } from "@/features/trips/hooks/use-stored-bookings";
import { pickupMs } from "@/features/trips/utils/trips";
import { useRequireSession } from "@/features/auth/hooks/use-require-session";

/**
 * The demo /payment/[reference] page: the saved booking, how much is due, and paying (saved in this browser).
 * Needs a login: a logged-out visitor is sent to /login and back.
 * `ready` is false until the browser is running and the login is confirmed; `booking` is undefined when it is not on this device.
 */
export function useDemoPayment(reference: string) {
  const session = useRequireSession();
  const bookings = useStoredBookings();
  const now = useNow();
  const b = bookings.find((x) => x.reference === normalizeReference(reference));

  const status = b ? paymentStatusOf(b) : undefined;
  const dueNow = b ? (b.dueNow ?? b.total) : 0;

  return {
    ready: now > 0 && Boolean(session),
    booking: b,
    status,
    dueNow,
    balance: b ? b.total - (status === "paid" ? b.paidNow : dueNow) : 0,
    /** Never paid and the pickup time has passed. */
    expired: b !== undefined && status !== "paid" && now >= pickupMs(b),
    markPaid: () => b && markPaid(b),
    markFailed: () => b && markPaymentFailed(b.reference),
  };
}
