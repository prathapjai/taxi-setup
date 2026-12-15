// The customer's alerts, built from saved bookings (no server yet). Pure code, no React.
import { paymentStatusOf, type StoredBooking } from "@/features/trips/utils/bookings";
import { formatINR } from "@/shared/utils/format-currency";

export type NotificationKind = "ok" | "warn" | "cancel";
export type Notification = { id: string; at: number; title: string; text: string; kind: NotificationKind };

/** Payment and cancellation alerts for each booking, newest first. */
export function buildNotifications(bookings: StoredBooking[]): Notification[] {
  return bookings
    .flatMap((b) => {
      const pay = paymentStatusOf(b);
      const list: Notification[] = [];

      if (pay === "paid")
        list.push({
          id: `${b.reference}-paid`,
          at: b.paidAt ?? b.createdAt, // confirmed when the payment arrived, not when the form was submitted
          kind: "ok",
          title: `Booking ${b.reference} confirmed`,
          text: `${b.routeTitle}. ${formatINR(b.paidNow)} paid. We’re finding your service provider.`,
        });
      else
        list.push({
          id: `${b.reference}-unpaid`,
          at: b.createdAt,
          kind: "warn",
          title: `Payment ${pay === "failed" ? "failed" : "pending"} for ${b.reference}`,
          text: `${b.routeTitle}. Complete the payment to confirm your booking.`,
        });

      if (b.cancelledAt)
        list.push({
          id: `${b.reference}-cancelled`,
          at: b.cancelledAt,
          kind: "cancel",
          title: `Booking ${b.reference} cancelled`,
          text: b.refund ? `Refund of ${formatINR(b.refund)} initiated.` : "No refund applied.",
        });

      return list;
    })
    .sort((a, b) => b.at - a.at);
}
