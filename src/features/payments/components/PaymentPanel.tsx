"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck } from "lucide-react";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import { useBooking } from "@/features/bookings";
import { canPay, formatWhen, rupees, statusText } from "@/features/bookings/utils/read-booking";
import { errorMessage } from "@/shared/api/api-error";
import { useStartPayment, useVerifyPayment } from "../hooks/use-payment";
import type { RazorpayResponse } from "../types/payment.types";
import { readOrder } from "../utils/read-order";
import { loadCheckout } from "../utils/razorpay";
import { Button, ButtonLink } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

/**
 * Pay for a booking. Order of events:
 *  1. our server asks the API to create the Razorpay order
 *  2. the customer pays inside Razorpay's own window
 *  3. we send the proof to the API, which checks the signature. ONLY that answer makes the booking paid.
 */
export default function PaymentPanel({ reference }: { reference: string }) {
  const q = useBooking(reference);
  const start = useStartPayment();
  const verify = useVerifyPayment();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [debug, setDebug] = useState<unknown>(null);

  if (q.isPending) return <LoadingState height="h-64" />;
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;

  const b = q.data;
  const paid = !canPay(b.status) && b.status !== "cancelled";

  async function pay() {
    setMessage("");
    setDebug(null);
    setBusy(true);

    let started: unknown;
    try {
      started = await start.mutateAsync(reference);
    } catch (e) {
      setBusy(false);
      return setMessage(errorMessage(e));
    }
    const order = readOrder(started);
    if (!order.orderId || !order.keyId) {
      setBusy(false);
      setDebug(started);
      return setMessage("The payment was created, but the order id or Razorpay key was not found in the answer. See the details below.");
    }
    if (!(await loadCheckout()) || !window.Razorpay) {
      setBusy(false);
      return setMessage("Could not load the Razorpay payment window. Check your connection and try again.");
    }

    const checkout = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      ...(order.amount ? { amount: order.amount } : {}),
      currency: order.currency,
      name: "GoCabxi",
      description: `Booking ${reference}`,
      handler: async (r: RazorpayResponse) => {
        try {
          await verify.mutateAsync({ razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature });
        } catch (e) {
          setMessage(errorMessage(e, "We could not confirm your payment. If money was taken, it will be matched to your booking shortly."));
        }
        setBusy(false);
      },
      modal: {
        ondismiss: () => {
          setBusy(false);
          setMessage("The payment window was closed. Your booking is saved, so you can pay again.");
        },
      },
    });
    checkout.on("payment.failed", () => {
      setBusy(false);
      setMessage("The payment did not go through. You can try again.");
    });
    checkout.open();
  }

  if (paid)
    return (
      <section className="panel p-6 text-center sm:p-8" aria-live="polite">
        <CircleCheck size={48} className="mx-auto text-brand-text" aria-hidden="true" />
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
