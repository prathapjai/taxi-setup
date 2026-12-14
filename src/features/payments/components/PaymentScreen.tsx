"use client";

import Link from "next/link";
import { CircleCheck, CircleX, FileText, UserRound } from "lucide-react";
import { markPaid, markPaymentFailed, normalizeReference, paymentStatusOf } from "@/features/trips/utils/bookings";
import { useNow, useStoredBookings } from "@/features/trips/hooks/use-stored-bookings";
import { formatINR } from "@/shared/utils/format-currency";
import { siteConfig } from "@/config/site";
import { paymentConfig } from "@/config/env";
import { formatPickup, pickupMs } from "@/features/trips/utils/trips";
import DemoGateway from "./DemoGateway";
import { ButtonLink } from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";

export default function PaymentScreen({ reference }: { reference: string }) {
  const bookings = useStoredBookings();
  const now = useNow();
  if (now === 0) return <LoadingState height="h-72" />;

  const b = bookings.find((x) => x.reference === normalizeReference(reference));
  if (!b)
    return (
      <p className="panel p-6 text-sm text-muted-foreground">
        We couldn’t find this booking on this device.{" "}
        <Link href={siteConfig.routes.booking} className="font-semibold text-brand-text hover:underline">Start a new booking</Link>
      </p>
    );

  const status = paymentStatusOf(b);
  const dueNow = b.dueNow ?? b.total;
  const balance = b.total - (status === "paid" ? b.paidNow : dueNow);

  const summary = (
    <dl className="mt-5 space-y-2 rounded-xl bg-muted p-4 text-left text-sm">
      <Row label="Booking" value={b.reference} mono />
      <Row label="Trip" value={`${b.routeTitle} (${b.tripLabel})`} />
      <Row label="Pickup" value={formatPickup(b.pickupAt)} />
      <Row label="Car" value={`${b.carName} (or similar)`} />
      <Row label="Trip total" value={formatINR(b.total)} />
      {balance > 0 && <Row label="Balance to pay later" value={formatINR(balance)} />}
    </dl>
  );

  if (b.cancelledAt)
    return (
      <section className="panel p-8 text-center">
        <h1 className="text-2xl font-extrabold">This booking was cancelled</h1>
        <ButtonLink href="/customer/trips" className="mt-5">Go to My Trips</ButtonLink>
      </section>
    );

  /* ---------- EXPIRED: never paid and the pickup time has passed ---------- */
  if (status !== "paid" && now >= pickupMs(b))
    return (
      <section className="panel p-8 text-center">
        <h1 className="text-2xl font-extrabold">This booking has expired</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The pickup time has passed and no payment was taken, so this booking can no longer be paid for.
        </p>
        <ButtonLink href={siteConfig.routes.booking} className="mt-5">Book a new cab</ButtonLink>
      </section>
    );

  /* ---------- PAID: confirmation ---------- */
  if (status === "paid")
    return (
      <section className="panel p-6 text-center sm:p-8" aria-live="polite">
        <CircleCheck size={48} className="mx-auto text-brand-text" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">Payment successful</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Booking <strong className="font-mono text-foreground">{b.reference}</strong> is confirmed.
        </p>

        {/* Vendor-led rule: never show a driver before a vendor accepts. */}
        <div className="mt-5 rounded-xl bg-brand-light p-4 text-left">
          <p className="font-semibold text-brand-text">Finding your service provider...</p>
          <p className="mt-1 text-sm text-body">We’ll show your driver and vehicle as soon as a provider accepts.</p>
          <p className="mt-3 flex items-center gap-2 text-sm">
            <UserRound size={16} className="text-subtle" aria-hidden="true" />
            Driver &amp; vehicle: <strong>Not assigned</strong>
          </p>
        </div>

        {summary}
        <Row2 label="Paid now" value={formatINR(b.paidNow)} id={b.paymentId} />

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href={`/track-ride?ref=${b.reference}`}>Track booking</ButtonLink>
          <ButtonLink href="/customer/trips" variant="outline">My Trips</ButtonLink>
          <ButtonLink href={`/customer/invoice/${b.reference}`} variant="outline"><FileText size={15} aria-hidden="true" /> Receipt</ButtonLink>
        </div>
      </section>
    );

  /* ---------- PENDING / FAILED: pay ---------- */
  const failed = status === "failed";
  return (
    <section className="panel p-6 sm:p-8">
      {failed ? (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          <CircleX size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Payment failed</p>
            <p>Your payment didn’t go through. Your booking is saved, so you can try again.</p>
          </div>
        </div>
      ) : null}

      <h1 className="text-2xl font-extrabold">{failed ? "Try your payment again" : "Complete your payment"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your booking is confirmed only after payment. Amount to pay now:{" "}
        <strong className="text-foreground">{formatINR(dueNow)}</strong>
      </p>

      {summary}

      <div className="mt-5">
        {paymentConfig.demoPayments ? (
          <DemoGateway
            amount={dueNow}
            retry={failed}
            onSuccess={() => markPaid(b)}
            onFailure={() => markPaymentFailed(b.reference)}
          />
        ) : (
          // Live site, real gateway not connected yet: never show the demo buttons to customers.
          <p role="status" className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            Online payment is being set up. Your booking is saved. Please call{" "}
            <a href={siteConfig.phone.href} className="font-semibold text-brand-text hover:underline">{siteConfig.phone.label}</a>{" "}
            to complete it.
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href={siteConfig.routes.booking} className="link-body">Back to booking</Link>
        <Link href="/customer/trips" className="link-body">Pay later from My Trips</Link>
      </div>
    </section>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`text-right font-semibold ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

function Row2({ label, value, id }: { label: string; value: string; id?: string }) {
  return (
    <p className="mt-3 text-sm text-muted-foreground">
      {label}: <strong className="text-foreground">{value}</strong>
      {id && <> · Payment ID <span className="font-mono">{id}</span></>}
    </p>
  );
}
