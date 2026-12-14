"use client";

import Link from "next/link";
import { useState } from "react";
import ErrorState from "@/components/common/ErrorState";
import KeyValues from "@/components/common/KeyValues";
import LoadingState from "@/components/common/LoadingState";
import { errorMessage } from "@/shared/api/api-error";
import { useBooking, useCancelBooking } from "../hooks/use-bookings";
import { canCancel, canPay, formatWhen, rupees, statusText } from "../utils/read-booking";
import { Button, ButtonLink } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";
import { Chip } from "@/components/common/Chip";

export default function TripDetail({ reference }: { reference: string }) {
  const q = useBooking(reference);
  const cancel = useCancelBooking(reference);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");

  if (q.isPending) return <LoadingState height="h-64" />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;
  const b = q.data;

  async function doCancel() {
    try {
      await cancel.mutateAsync(reason);
      setConfirming(false);
    } catch {
      /* the message is shown below from cancel.error */
    }
  }

  return (
    <div className="space-y-4">
      <Link href="/customer/live-trips" className="link-muted text-sm">&larr; My Trips</Link>
      <div className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-semibold">{b.reference ?? reference}</p>
            <h1 className="text-xl font-extrabold">{[b.from, b.to].filter(Boolean).join(" → ") || "Trip details"}</h1>
            <p className="text-sm text-muted-foreground">{formatWhen(b.pickupAt)}{b.vehicle ? ` · ${b.vehicle}` : ""}</p>
          </div>
          <div className="text-right">
            <Chip tone="soft">{statusText(b.status)}</Chip>
            <p className="mt-1 text-lg font-bold">{rupees(b.total)}</p>
          </div>
        </div>

        {/* Vendor-led rule: driver details are shown only when the API provides them. */}
        <div className="mt-4 flex flex-wrap gap-3">
          {canPay(b.status) && <ButtonLink href={`/pay/${encodeURIComponent(reference)}`}>Pay now</ButtonLink>}
          {canCancel(b.status) && !confirming && (
            <Button variant="outline" className="text-destructive" onClick={() => setConfirming(true)}>Cancel booking</Button>
          )}
        </div>

        {confirming && (
          <div className="mt-4 rounded-xl bg-muted p-4">
            <p className="text-sm font-semibold">Cancel this booking?</p>
            <p className="text-sm text-muted-foreground">Refunds follow the cancellation policy and are decided by the server.</p>
            <label htmlFor="cx-reason" className="field-label mt-3">Reason (optional)</label>
            <input id="cx-reason" className="field-control" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
            {cancel.isError && <FormError>{errorMessage(cancel.error)}</FormError>}
            <div className="mt-3 flex gap-2">
              <Button variant="danger" disabled={cancel.isPending} onClick={doCancel}>{cancel.isPending ? "Cancelling..." : "Yes, cancel"}</Button>
              <Button variant="outline" onClick={() => setConfirming(false)}>Keep booking</Button>
            </div>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="mb-3 font-semibold">Booking details</h2>
        <KeyValues data={b.raw} />
      </div>
    </div>
  );
}
