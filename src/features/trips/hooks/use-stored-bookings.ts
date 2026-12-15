"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useSession } from "@/shared/auth";
import { getBookingsSnapshot, parseBookings, subscribeBookings } from "@/features/trips/utils/bookings";

/** The bookings saved in this browser (an empty list on the server). */
export function useStoredBookings() {
  const raw = useSyncExternalStore(subscribeBookings, getBookingsSnapshot, () => null);
  return useMemo(() => parseBookings(raw), [raw]);
}

/**
 * Only the logged-in customer's bookings (for every /customer page).
 * Older bookings without a saved mobile stay visible to everyone on this device.
 * The Track and Payment pages look up by reference, so they keep using useStoredBookings().
 */
export function useMyBookings() {
  const all = useStoredBookings();
  const session = useSession();
  return useMemo(
    () => (session ? all.filter((b) => !b.mobile || b.mobile === session.mobile) : all),
    [all, session],
  );
}

const TICK_MS = 30_000;
const subscribeClock = (onTick: () => void) => {
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
};

/** The current time, refreshed every 30 seconds. Returns 0 on the server. */
export function useNow() {
  return useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / TICK_MS) * TICK_MS,
    () => 0,
  );
}