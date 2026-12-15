"use client";

import { useState } from "react";
import { cancelNow, countByTab, getTripStatus, pickupMs, tabOf, type TripTab } from "@/features/trips/utils/trips";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { formatINR } from "@/shared/utils/format-currency";

/**
 * My Trips: the customer's saved bookings split into Upcoming / Completed / Cancelled tabs,
 * and the cancel flow (ask, confirm, show the refund). `ready` is false until the browser is running.
 */
export function useMyTrips() {
  const bookings = useMyBookings();
  const now = useNow(); // 0 until the browser is running
  const [tab, setTab] = useState<TripTab>("upcoming");
  const [confirming, setConfirming] = useState<string | null>(null); // reference being cancelled
  const [notice, setNotice] = useState("");

  const all = bookings.map((b) => ({ b, status: getTripStatus(b, now) }));
  const counts = countByTab(all.map((r) => r.status));
  const rows = all
    .filter((r) => tabOf(r.status) === tab)
    .sort((x, y) => (tab === "upcoming" ? pickupMs(x.b) - pickupMs(y.b) : pickupMs(y.b) - pickupMs(x.b)));

  const confirmCancel = (reference: string) => {
    const booking = bookings.find((b) => b.reference === reference);
    if (!booking) return setConfirming(null);

    const amount = cancelNow(booking); // refund is worked out at the moment of clicking

    setConfirming(null);
    setNotice(amount > 0 ? `${reference} cancelled. ${formatINR(amount)} will be refunded.` : `${reference} cancelled. No refund applies.`);
    setTab("cancelled");
  };

  return {
    ready: now > 0,
    now,
    tab,
    setTab,
    counts,
    rows,
    notice,
    /** The booking in the cancel dialog, or null when it is closed. */
    cancelTarget: bookings.find((b) => b.reference === confirming) ?? null,
    askCancel: (reference: string) => setConfirming(reference),
    closeCancel: () => setConfirming(null),
    confirmCancel,
  };
}
