"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage, isApiError } from "@/shared/api/api-error";
import { isObj } from "@/shared/utils/pick";
import { useCreateBooking } from "../hooks/use-bookings";
import { passengerSchema, toBookingInput, type PassengerValues } from "../schemas/passenger.schema";
import { readBooking } from "../utils/read-booking";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

/** Creates the booking from a quote. The server decides the fare and the reference. */
export default function PassengerForm({ quoteId, vehicleCategoryId }: { quoteId: string; vehicleCategoryId: string }) {
  const router = useRouter();
  const create = useCreateBooking();
  const [notice, setNotice] = useState("");

  // One key per attempt. It is made when the customer clicks (not while rendering) and kept for safe retries.
  const idemKey = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PassengerValues>({
    resolver: zodResolver(passengerSchema),
    defaultValues: { passengerName: "", passengerMobile: "", passengerEmail: "", specialNotes: "" },
  });

  async function onSubmit(values: PassengerValues) {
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="panel space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="font-bold">Passenger details</h2>
        <p className="text-sm text-muted-foreground">Leave these empty to use your own name and mobile number.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="bk-name">Passenger name</label>
          <input id="bk-name" className="field-control" maxLength={80} {...register("passengerName")} />
          {errors.passengerName && <FormError>{errors.passengerName.message}</FormError>}
        </div>
        <div>
          <label className="field-label" htmlFor="bk-mob">Passenger mobile</label>
          <input id="bk-mob" className="field-control" placeholder="+919876543210" {...register("passengerMobile")} />
          {errors.passengerMobile && <FormError>{errors.passengerMobile.message}</FormError>}
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="bk-mail">Email</label>
          <input id="bk-mail" type="email" className="field-control" {...register("passengerEmail")} />
          {errors.passengerEmail && <FormError>{errors.passengerEmail.message}</FormError>}
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="bk-notes">Special instructions</label>
          <textarea id="bk-notes" className="field-control" rows={3} maxLength={300} placeholder="e.g. Flight AI 540, lands 06:40" {...register("specialNotes")} />
          {errors.specialNotes && <FormError>{errors.specialNotes.message}</FormError>}
        </div>
      </div>
      {notice && <FormError>{notice}</FormError>}
      <Button type="submit" size="cta" disabled={create.isPending}>
        {create.isPending ? "Booking..." : "Confirm booking and pay"}
      </Button>
    </form>
  );
}
