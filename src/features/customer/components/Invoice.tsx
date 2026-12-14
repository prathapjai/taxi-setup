"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { findBooking, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { useProfile } from "@/shared/auth/profile";
import { formatINR } from "@/shared/utils/format-currency";
import { formatPickup, getFareBreakup } from "@/features/trips/utils/trips";
import { GST_RATE } from "@/config/addons";
import { Button, ButtonLink } from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";

export default function Invoice({ reference }: { reference: string }) {
  const bookings = useMyBookings();
  const profile = useProfile();
  const now = useNow();
  if (now === 0) return <LoadingState height="h-64" />;

  const ref = normalizeReference(reference);
  const b = findBooking(bookings, ref, now);
  if (!b)
    return (
      <p className="panel p-6 text-sm text-muted-foreground">
        Invoice not found on this device. <Link href="/customer/trips" className="font-semibold text-brand-text hover:underline">Back to My Trips</Link>
      </p>
    );

  // No tax invoice before the payment is received.
  if (paymentStatusOf(b) !== "paid")
    return (
      <section className="panel max-w-2xl p-6 text-sm">
        <h1 className="text-xl font-extrabold">Invoice not available yet</h1>
        <p className="mt-2 text-muted-foreground">Your invoice is created once the payment for <span className="font-mono">{b.reference}</span> is received.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {!b.cancelledAt && <ButtonLink href={`/payment/${b.reference}`}>Complete payment</ButtonLink>}
          <ButtonLink href="/customer/trips" variant="outline">Back to My Trips</ButtonLink>
        </div>
      </section>
    );

  const { fare: subtotal, gst } = getFareBreakup(b.total);

  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <h1 className="text-2xl font-extrabold tracking-tight">Invoice</h1>
        <Button onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print / Save PDF</Button>
      </div>

      <article className="panel p-6 text-sm sm:p-8">
        <header className="flex flex-wrap justify-between gap-3">
          <div><p className="text-xl font-extrabold">GoCabxi</p><p className="text-muted-foreground">Tax invoice (demo)</p></div>
          <div className="sm:text-right"><p className="font-mono font-semibold">{b.reference}</p><p className="text-muted-foreground">Booked {new Date(b.createdAt).toLocaleDateString("en-IN")}</p></div>
        </header>

        <dl className="mt-6 grid gap-3 border-t pt-4 sm:grid-cols-2">
          <div><dt className="text-xs text-muted-foreground">Billed to</dt><dd className="font-semibold">{profile.name || "Customer"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Trip</dt><dd className="font-semibold">{b.routeTitle} ({b.tripLabel})</dd></div>
          <div><dt className="text-xs text-muted-foreground">Pickup</dt><dd className="font-semibold">{formatPickup(b.pickupAt)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Car</dt><dd className="font-semibold">{b.carName}</dd></div>
        </dl>

        <table className="mt-6 w-full border-t">
          <tbody className="[&_td]:py-2 [&_tr]:border-b">
            <tr><td>Fare &amp; extras</td><td className="text-right">{formatINR(subtotal)}</td></tr>
            <tr><td>GST ({Math.round(GST_RATE * 100)}%)</td><td className="text-right">{formatINR(gst)}</td></tr>
            <tr className="font-bold"><td>Total</td><td className="text-right">{formatINR(b.total)}</td></tr>
            <tr><td>Paid</td><td className="text-right">{formatINR(b.paidNow)}</td></tr>
            <tr className="font-semibold"><td>Balance due</td><td className="text-right">{formatINR(b.cancelledAt ? 0 : b.total - b.paidNow)}</td></tr>
          </tbody>
        </table>
        <p className="mt-4 text-muted-foreground">Payment: Paid{b.paymentId ? ` (ID ${b.paymentId})` : ""}</p>
        {b.cancelledAt && <p className="mt-2 text-muted-foreground">Cancelled. Refund: {formatINR(b.refund ?? 0)}</p>}
      </article>
    </div>
  );
}
