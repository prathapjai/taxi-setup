"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { logout, useSession } from "@/shared/auth";
import { useProfile } from "@/shared/auth/profile";
import { findBooking, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { countByTab, getFareBreakup, getTripStatus, needsPayment, pickupMs, tabOf } from "@/features/trips/utils/trips";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { buildNotifications } from "../utils/notifications";

/**
 * The /customer area guard: sends a logged-out visitor to /login (and back here afterwards).
 * `session` is undefined while checking, null when logged out.
 */
export function useCustomerArea() {
  const path = usePathname();
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session === null) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [session, path, router]);

  const signOut = () => {
    logout();
    router.replace("/login");
  };
  const isActive = (href: string) => (href === "/customer" ? path === href : path.startsWith(href));

  return { session, signOut, isActive };
}

/** The dashboard overview: trip counts, the next upcoming trip and the trips still waiting for payment. */
export function useCustomerOverview() {
  const bookings = useMyBookings();
  const profile = useProfile();
  const now = useNow();

  const rows = bookings.map((b) => ({ b, status: getTripStatus(b, now) }));
  const counts = countByTab(rows.map((r) => r.status));

  return {
    ready: now > 0,
    profile,
    counts,
    next: rows.filter((r) => tabOf(r.status) === "upcoming").sort((x, y) => pickupMs(x.b) - pickupMs(y.b))[0],
    unpaid: rows.filter((r) => needsPayment(r.status)),
  };
}

/** One invoice: the booking, who it is billed to and the fare split. `paid` is false before payment. */
export function useInvoice(reference: string) {
  const bookings = useMyBookings();
  const profile = useProfile();
  const now = useNow();
  const booking = now > 0 ? findBooking(bookings, normalizeReference(reference), now) : undefined;

  return {
    ready: now > 0,
    booking,
    profile,
    paid: booking ? paymentStatusOf(booking) === "paid" : false,
    breakup: booking ? getFareBreakup(booking.total) : { fare: 0, gst: 0 },
  };
}

/** Alerts built from the customer's saved bookings, newest first. */
export function useNotifications() {
  return buildNotifications(useMyBookings());
}
