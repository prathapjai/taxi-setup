"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { PATTERNS } from "@/config/validation";
import { DEMO_REFERENCE, findBooking, normalizeReference } from "@/features/trips/utils/bookings";
import { useNow, useStoredBookings } from "@/features/trips/hooks/use-stored-bookings";

/** Track ride: the reference box (pre-filled from ?ref=), its check, and the booking it finds. */
export function useTrackBooking() {
  const initial = useSearchParams().get("ref") ?? ""; // /track-ride?ref=GCX123456

  const [value, setValue] = useState(initial);
  const [queried, setQueried] = useState(normalizeReference(initial)); // the reference being shown
  const [error, setError] = useState("");

  const bookings = useStoredBookings();
  const now = useNow(); // 0 until the page is running in the browser

  const booking = queried && now > 0 ? findBooking(bookings, queried, now) : undefined;
  const notFound = queried !== "" && now > 0 && !booking;

  const change = (next: string) => {
    setValue(next);
    setError("");
  };

  const search = () => {
    const ref = normalizeReference(value);
    if (!ref) return setError("Enter your booking reference.");
    if (!PATTERNS.trackReference.test(ref))
      return setError(`That doesn't look like a booking reference. It looks like ${DEMO_REFERENCE}.`);
    setError("");
    setQueried(ref);
  };

  /** Shows the demo booking, for visitors who have none of their own. */
  const trySample = () => {
    setValue(DEMO_REFERENCE);
    setError("");
    setQueried(DEMO_REFERENCE);
  };

  return { value, change, error, search, trySample, queried, booking, notFound, now };
}
