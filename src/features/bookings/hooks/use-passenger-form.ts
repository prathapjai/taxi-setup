"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage, isApiError } from "@/shared/api/api-error";
import { isObj } from "@/shared/utils/pick";
import { useCreateBooking } from "./use-bookings";
import { passengerSchema, toBookingInput, type PassengerValues } from "../schemas/passenger.schema";
import { readBooking } from "../utils/read-booking";

/** Creates the booking from a quote (with a retry-safe Idempotency-Key), then opens the payment page. */
export function usePassengerForm(quoteId: string, vehicleCategoryId: string) {
  const router = useRouter();
  const create = useCreateBooking();
  const [notice, setNotice] = useState("");

  // One key per attempt. It is made when the customer clicks (not while rendering) and kept for safe retries.
  const idemKey = useRef<string | null>(null);

  const form = useForm<PassengerValues>({
    resolver: zodResolver(passengerSchema),
    defaultValues: { passengerName: "", passengerMobile: "", passengerEmail: "", specialNotes: "" },
  });

  async function createBooking(values: PassengerValues) {
    setNotice("");
    idemKey.current ??= crypto.randomUUID();
    try {
      const data = await create.mutateAsync({ input: toBookingInput(quoteId, vehicleCategoryId, values), idempotencyKey: idemKey.current });
      const reference = readBooking(data).reference;
      if (reference) return router.push(`/pay/${encodeURIComponent(reference)}`);
      setNotice("Booked, but the reference was not found in the answer. Open My Trips to continue.");
      if (isObj(data)) console.info("[book] answer fields:", Object.keys(data));
    } catch (e) {
      // A network problem or a server error may have created the booking: keep the key so a retry returns the same one.
      // A refused request (4xx) cannot have created it, and the details may change: start with a new key.
      if (isApiError(e) && e.status >= 400 && e.status < 500) idemKey.current = null;
      setNotice(errorMessage(e));
    }
  }

  return {
    register: form.register,
    errors: form.formState.errors,
    submit: form.handleSubmit(createBooking),
    busy: create.isPending,
    notice,
  };
}
