"use client";

import { useState } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { useCancelBooking } from "./use-bookings";

/** The "Cancel booking" step on a trip: ask, optional reason, confirm, and the API error if it fails. */
export function useCancelTrip(reference: string) {
  const cancel = useCancelBooking(reference);
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");

  async function confirm() {
    try {
      await cancel.mutateAsync(reason);
      setConfirming(false);
    } catch {
      /* the message is returned below as `error` */
    }
  }

  return {
    confirming,
    ask: () => setConfirming(true),
    keep: () => setConfirming(false),
    reason,
    setReason,
    confirm,
    busy: cancel.isPending,
    error: cancel.isError ? errorMessage(cancel.error) : "",
  };
}
