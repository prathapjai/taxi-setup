"use client";

import { useState } from "react";
import { findBooking, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { cancelNow, freeCancellationEndsAt, getFareBreakup, getTripStatus, isOpen, needsPayment } from "@/features/trips/utils/trips";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { getTrackingState } from "@/features/tracking/utils/tracking";

/**
 * One saved trip for the /customer/trips/[reference] page: its status, money, driver and the cancel flow.
 * `ready` is false until the browser is running; `trip` is null when the booking is not on this device.
 */
export function useCustomerTrip(reference: string) {
  const bookings = useMyBookings();
  const now = useNow(); // 0 until the browser is running
  const [cancelling, setCancelling] = useState(false);

  const b = now > 0 ? findBooking(bookings, normalizeReference(reference), now) : undefined;

  const trip = b
    ? (() => {
        const status = getTripStatus(b, now);
        const tracking = getTrackingState(b, now);
        const stored = bookings.some((x) => x.reference === b.reference); // the built-in sample can't be cancelled
        const { fare, gst } = getFareBreakup(b.total);
        return {
          booking: b,
          status,
          tracking,
          paymentStatus: paymentStatusOf(b),
          paid: paymentStatusOf(b) === "paid",
          unpaid: needsPayment(status),
          inactive: status === "cancelled" || status === "payment_expired",
          canCancel: stored && isOpen(status),
          fare,
          gst,
          balance: b.cancelledAt ? 0 : b.total - b.paidNow,
          freeUntil: freeCancellationEndsAt(b),
          // Vendor-led rule: driver details only once the backend supplies them.
          driver: tracking.current >= 3 ? b.driver : undefined,
        };
      })()
    : null;

  return {
    ready: now > 0,
    now,
    trip,
    /** The booking in the cancel dialog, or null when it is closed. */
    cancelTarget: cancelling && trip?.canCancel ? trip.booking : null,
    askCancel: () => setCancelling(true),
    closeCancel: () => setCancelling(false),
    confirmCancel: (x: NonNullable<typeof b>) => {
      cancelNow(x);
      setCancelling(false);
    },
  };
}
