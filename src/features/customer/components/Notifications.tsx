"use client";

import { BellRing, CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { paymentStatusOf } from "@/features/trips/utils/bookings";
import { useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { formatINR } from "@/shared/utils/format-currency";

type Kind = "ok" | "warn" | "cancel";
type Item = { id: string; at: number; title: string; text: string; kind: Kind };

const icon = { ok: CircleCheck, warn: CircleAlert, cancel: CircleX } as const;
const tile: Record<Kind, string> = {
  ok: "icon-tile-soft",
  warn: "bg-highlight/20 text-foreground",
  cancel: "bg-destructive/10 text-destructive",
};

/** Built from saved bookings (no server yet), newest first. */
export default function Notifications() {
  const bookings = useMyBookings();

  const items: Item[] = bookings
    .flatMap((b) => {
      const pay = paymentStatusOf(b);
      const list: Item[] = [];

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

  if (items.length === 0)
    return (
      <div className="panel p-8 text-center text-sm text-muted-foreground">
        <BellRing className="mx-auto mb-2 text-subtle" aria-hidden="true" />You’re all caught up.
      </div>
    );

  return (
    <ul className="space-y-3">
      {items.map((n) => {
        const Icon = icon[n.kind];
        return (
          <li key={n.id} className="panel flex gap-3 p-4">
            <span className={`icon-tile size-10 ${tile[n.kind]}`}>
              <Icon size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{n.title}</p>
              <p className="text-body">{n.text}</p>
              <time className="text-xs text-muted-foreground" dateTime={new Date(n.at).toISOString()}>
                {new Date(n.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </time>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
