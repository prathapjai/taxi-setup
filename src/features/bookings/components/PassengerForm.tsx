"use client";

import { usePassengerForm } from "../hooks/use-passenger-form";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";
import { TextArea, TextInput } from "@/components/form";

/** Creates the booking from a quote. The server decides the fare and the reference. */
export default function PassengerForm({ quoteId, vehicleCategoryId }: { quoteId: string; vehicleCategoryId: string }) {
  const { control, submit, busy, notice } = usePassengerForm(quoteId, vehicleCategoryId);

  return (
    <form onSubmit={submit} noValidate className="panel space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="font-bold">Passenger details</h2>
        <p className="text-sm text-muted-foreground">Leave these empty to use your own name and mobile number.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput control={control} name="passengerName" label="Passenger name" maxLength={80} />
        <TextInput control={control} name="passengerMobile" label="Passenger mobile" type="tel" placeholder="+919876543210" />
        <TextInput control={control} name="passengerEmail" label="Email" type="email" className="sm:col-span-2" />
        <TextArea
          control={control}
          name="specialNotes"
          label="Special instructions"
          rows={3}
          maxLength={300}
          showCount
          placeholder="e.g. Flight AI 540, lands 06:40"
          className="sm:col-span-2"
        />
      </div>
      {notice && <FormError>{notice}</FormError>}
      <Button type="submit" size="cta" disabled={busy}>
        {busy ? "Booking..." : "Confirm booking and pay"}
      </Button>
    </form>
  );
}
