"use client";

import { usePassengerForm } from "../hooks/use-passenger-form";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

/** Creates the booking from a quote. The server decides the fare and the reference. */
export default function PassengerForm({ quoteId, vehicleCategoryId }: { quoteId: string; vehicleCategoryId: string }) {
  const { register, errors, submit, busy, notice } = usePassengerForm(quoteId, vehicleCategoryId);

  return (
    <form onSubmit={submit} noValidate className="panel space-y-4 p-5 sm:p-6">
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
      <Button type="submit" size="cta" disabled={busy}>
        {busy ? "Booking..." : "Confirm booking and pay"}
      </Button>
    </form>
  );
}
