"use client";

import { useState } from "react";
import { useBooking } from "@/features/bookings";
import { canPay } from "@/features/bookings/utils/read-booking";
import { errorMessage } from "@/shared/api/api-error";
import type { RazorpayResponse } from "../types/payment.types";
import { readOrder } from "../utils/read-order";
import { loadCheckout } from "../utils/razorpay";
import { useStartPayment, useVerifyPayment } from "./use-payment";

/**
 * Pay for a booking. Order of events:
 *  1. our server asks the API to create the Razorpay order
 *  2. the customer pays inside Razorpay's own window
 *  3. we send the proof to the API, which checks the signature. ONLY that answer makes the booking paid.
 */
export function usePayBooking(reference: string) {
  const booking = useBooking(reference);
  const start = useStartPayment();
  const verify = useVerifyPayment();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [debug, setDebug] = useState<unknown>(null);

  const status = booking.data?.status;
  const paid = status !== undefined && !canPay(status) && status !== "cancelled";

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

  return { booking, paid, busy, message, debug, pay };
}
