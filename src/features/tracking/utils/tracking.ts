import { paymentStatusOf, type StoredBooking } from "@/features/trips/utils/bookings";
import { pickupMs, TRIP_LENGTH_MS } from "@/features/trips/utils/trips";

/** Status chain exactly as in the spec. */
export const trackingSteps = [
  { id: "confirmed", title: "Booking confirmed", text: "We have received your booking." },
  { id: "finding", title: "Finding your service provider...", text: "We are assigning a trusted partner to your trip." },
  { id: "accepted", title: "Vendor accepted", text: "A service provider has accepted your booking." },
  { id: "assigned", title: "Driver and vehicle assigned", text: "Your driver and vehicle details are ready." },
  { id: "onway", title: "On the way", text: "Your driver is heading to the pickup point." },
  { id: "started", title: "Trip started", text: "Sit back and enjoy the ride." },
  { id: "done", title: "Completed", text: "Thanks for riding with GoCabxi." },
] as const;

/**
 * Honest status with no backend: a paid booking is "Finding your service provider..."
 * until the trip time has passed. Steps 3 to 6 (vendor accepted … trip started)
 * must come from the backend. Never fake them.
 */
export function getTrackingState(b: StoredBooking, now: number) {
  const base = { cancelled: false, unpaid: false, expired: false };

  if (b.cancelledAt) return { ...base, cancelled: true, current: -1, headline: "This booking was cancelled" };

  // Not confirmed until paid.
  const pay = paymentStatusOf(b);
  if (pay !== "paid") {
    if (now >= pickupMs(b)) return { ...base, expired: true, current: -1, headline: "This booking expired" };
    return { ...base, unpaid: true, current: -1, headline: pay === "failed" ? "Payment failed" : "Payment pending" };
  }

  if (now > pickupMs(b) + TRIP_LENGTH_MS)
    return { ...base, current: trackingSteps.length - 1, headline: "This trip is complete" };

  return { ...base, current: 1, headline: "Finding your service provider..." };
}
