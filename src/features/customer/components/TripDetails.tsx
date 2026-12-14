"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, FileText, MapPin } from "lucide-react";
import Detail from "@/components/common/Detail";
import DriverCard from "@/features/tracking/components/DriverCard";
import StatusTimeline from "@/features/tracking/components/StatusTimeline";
import { siteConfig } from "@/config/site";
import { findBooking, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { formatINR } from "@/shared/utils/format-currency";
import { getTrackingState } from "@/features/tracking/utils/tracking";
import {
  cancelNow,
  formatPickup,
  freeCancellationEndsAt,
  getFareBreakup,
  isOpen,
  needsPayment,
  getTripStatus,
  statusChip,
  statusLabel,
} from "@/features/trips/utils/trips";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { FREE_CANCELLATION_HOURS, GST_RATE } from "@/config/addons";
import CancelDialog from "./CancelDialog";
import { Button, ButtonLink } from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";
import { Chip } from "@/components/common/Chip";

export default function TripDetails({ reference }: { reference: string }) {
  const bookings = useMyBookings();
  const now = useNow(); // 0 until the browser is running
  const [cancelling, setCancelling] = useState(false);

  if (now === 0) return <LoadingState height="h-64" />;

  const b = findBooking(bookings, normalizeReference(reference), now);
  if (!b)
    return (
      <p className="panel p-6 text-sm text-muted-foreground">
        We couldn’t find this booking on this device.{" "}
        <Link href={siteConfig.routes.myTrips} className="font-semibold text-brand-text hover:underline">Back to My Trips</Link>
      </p>
    );

  const status = getTripStatus(b, now);
  const tracking = getTrackingState(b, now);
  const paid = paymentStatusOf(b) === "paid";
  const unpaid = needsPayment(status);
  const inactive = status === "cancelled" || status === "payment_expired";
  const stored = bookings.some((x) => x.reference === b.reference); // the built-in sample can't be cancelled
  const canCancel = stored && isOpen(status);

  const { fare, gst } = getFareBreakup(b.total);
  const balance = b.cancelledAt ? 0 : b.total - b.paidNow;
  const freeUntil = freeCancellationEndsAt(b);
  // Vendor-led rule: driver details only once the backend supplies them.
  const driver = tracking.current >= 3 ? b.driver : undefined;

  return (
    <div className="space-y-5">
      <div>
        <Link href={siteConfig.routes.myTrips} className="link-body inline-flex items-center gap-1 text-sm">
          <ArrowLeft size={16} aria-hidden="true" /> My Trips
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {b.routeTitle} <span className="text-base font-normal text-muted-foreground">({b.tripLabel})</span>
            </h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">{b.reference}</p>
          </div>
          <Chip tone={statusChip[status]}>{statusLabel[status]}</Chip>
        </div>
      </div>

      {/* ---- what needs attention ---- */}
      {unpaid && (
        <div role="status" className="panel flex flex-wrap items-center justify-between gap-3 bg-highlight/15 p-4 text-sm">
          <span>
            {status === "payment_failed" ? "Your payment failed. " : ""}
            Pay <strong>{formatINR(b.dueNow ?? b.total)}</strong> to confirm this booking.
          </span>
          <ButtonLink href={`/payment/${b.reference}`}>
            {status === "payment_failed" ? "Retry payment" : "Complete payment"}
          </ButtonLink>
        </div>
      )}
      {status === "payment_expired" && (
        <p role="status" className="panel p-4 text-sm text-muted-foreground">
          Payment was not completed before the pickup time, so this booking expired. No money was taken.{" "}
          <Link href={siteConfig.routes.booking} className="font-semibold text-brand-text hover:underline">Book a new cab</Link>
        </p>
      )}
      {status === "cancelled" && (
        <p role="status" className="panel p-4 text-sm text-muted-foreground">
          This booking was cancelled. Refund: <strong className="text-foreground">{formatINR(b.refund ?? 0)}</strong>
        </p>
      )}

      {/* ---- trip ---- */}
      <section className="panel p-6" aria-labelledby="trip-heading">
        <h2 id="trip-heading" className="text-lg font-bold">Trip</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Detail label="Pickup" value={formatPickup(b.pickupAt)} />
          <Detail label="Car" value={`${b.carName} (or similar)`} />
          <Detail label="Pickup location" value={b.pickupLocation} />
          {b.dropLocation && <Detail label="Drop location" value={b.dropLocation} />}
          <Detail label="Booked on" value={new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
          {b.passengers && <Detail label="Passengers" value={String(b.passengers)} />}
        </dl>
        {b.instructions && (
          <div className="mt-4 border-t pt-3 text-sm">
            <p className="text-xs text-muted-foreground">Special instructions</p>
            <p className="whitespace-pre-line">{b.instructions}</p>
          </div>
        )}
      </section>

      {!inactive && <StatusTimeline current={tracking.current} />}
      {!inactive && <DriverCard driver={driver} />}

      {/* ---- payment ---- */}
      <section className="panel p-6" aria-labelledby="pay-heading">
        <h2 id="pay-heading" className="text-lg font-bold">Payment</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Fare & extras" value={formatINR(fare)} />
          <Row label={`GST (${Math.round(GST_RATE * 100)}%)`} value={formatINR(gst)} />
          <div className="flex justify-between gap-4 border-t pt-2 text-base font-extrabold">
            <dt>Trip total</dt>
            <dd>{formatINR(b.total)}</dd>
          </div>
          <Row label="Paid" value={formatINR(b.paidNow)} />
          {balance > 0 && <Row label={paid ? "Balance to pay later" : "Amount still to pay"} value={formatINR(balance)} />}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Status: <strong className="text-foreground">{paid ? "Paid" : paymentStatusOf(b) === "failed" ? "Failed" : "Pending"}</strong>
          {b.paymentId && <> · Payment ID <span className="font-mono">{b.paymentId}</span></>}
        </p>
      </section>

      {/* ---- cancellation policy for this trip ---- */}
      {canCancel && (
        <section className="panel p-6" aria-labelledby="cancel-heading">
          <h2 id="cancel-heading" className="text-lg font-bold">Cancellation</h2>
          <p className="mt-2 text-sm text-body">
            {now <= freeUntil ? (
              <>Free cancellation until <strong>{formatPickup(freeUntil)}</strong> ({FREE_CANCELLATION_HOURS} hours before pickup). You get a full refund of what you paid.</>
            ) : (
              <>The free-cancellation window ({FREE_CANCELLATION_HOURS} hours before pickup) has ended, so cancelling now gives no refund.</>
            )}{" "}
            <Link href="/cancellation-policy" className="link-body font-semibold">Read the policy</Link>
          </p>
        </section>
      )}

      {/* ---- actions ---- */}
      <div className="flex flex-wrap gap-3">
        {status !== "payment_expired" && (
          <ButtonLink href={`${siteConfig.routes.trackRide}?ref=${b.reference}`}>
            <MapPin size={16} aria-hidden="true" /> Track ride
          </ButtonLink>
        )}
        {paid && (
          <ButtonLink href={`/customer/invoice/${b.reference}`} variant="outline">
            <FileText size={16} aria-hidden="true" /> Invoice
          </ButtonLink>
        )}
        <ButtonLink href="/customer/support" variant="outline">Need help?</ButtonLink>
        {canCancel && (
          <Button onClick={() => setCancelling(true)} variant="danger">Cancel booking</Button>
        )}
      </div>

      <CancelDialog
        booking={cancelling && canCancel ? b : null}
        now={now}
        onClose={() => setCancelling(false)}
        onConfirm={(x) => {
          cancelNow(x);
          setCancelling(false);
        }}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
