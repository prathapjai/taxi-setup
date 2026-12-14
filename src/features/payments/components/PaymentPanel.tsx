"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import { formatWhen, rupees, statusText } from "@/features/bookings/utils/read-booking";
import { errorMessage } from "@/shared/api/api-error";
import { usePayBooking } from "../hooks/use-pay-booking";
import { Button, ButtonLink } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";
import { Icon } from "@/components/icons";

/** Pay for a booking; the steps are in usePayBooking. */
export default function PaymentPanel({ reference }: { reference: string }) {
  const { booking: q, paid, busy, message, debug, pay } = usePayBooking(reference);

  if (q.isPending) return <LoadingState height="h-64" />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;
  const b = q.data;

  if (paid)
    return (
      <section className="panel p-6 text-center sm:p-8" aria-live="polite">
        <Icon icon={CircleCheck} size="4xl" className="mx-auto text-brand-text" />
        <h1 className="mt-4 text-2xl font-extrabold">{statusText(b.status)}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Booking <strong className="font-mono text-foreground">{b.reference ?? reference}</strong>
        </p>
        <p className="mt-3 text-sm">We will show your driver and vehicle as soon as a service provider accepts.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href={`/customer/live-trips/${encodeURIComponent(reference)}`}>View booking</ButtonLink>
          <ButtonLink href="/customer/live-trips" variant="outline">My Trips</ButtonLink>
        </div>
      </section>
    );

  if (b.status === "cancelled")
    return (
      <section className="panel p-8 text-center">
        <h1 className="text-2xl font-extrabold">This booking was cancelled</h1>
        <ButtonLink href="/customer/live-trips" className="mt-5">My Trips</ButtonLink>
      </section>
    );

  return (
    <section className="panel p-6 sm:p-8">
      <h1 className="text-2xl font-extrabold">Complete your payment</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your booking is confirmed only after payment.</p>
      <dl className="mt-5 space-y-2 rounded-xl bg-muted p-4 text-sm">
        <Row label="Booking" value={b.reference ?? reference} mono />
        <Row label="Trip" value={[b.from, b.to].filter(Boolean).join(" → ") || "-"} />
        <Row label="Pickup" value={formatWhen(b.pickupAt)} />
        <Row label="Car" value={b.vehicle ?? "-"} />
        <Row label="Total" value={rupees(b.total)} />
      </dl>
      {message && <FormError className="mt-4">{message}</FormError>}
      {debug !== null && (
        <pre className="mt-3 overflow-x-auto rounded-lg bg-muted p-3 text-xs">{JSON.stringify(debug, null, 2)}</pre>
      )}
      <Button onClick={pay} disabled={busy} size="cta" className="mt-5">
        {busy ? "Opening payment..." : "Pay now"}
      </Button>
      <p className="mt-4 text-center text-sm"><Link href="/customer/live-trips" className="link-body">Pay later from My Trips</Link></p>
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
