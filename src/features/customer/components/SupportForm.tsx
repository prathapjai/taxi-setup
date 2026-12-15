"use client";

import { useId } from "react";
import { focusFirstInvalid } from "@/shared/utils/focus-first-invalid";
import { CircleCheck, Send } from "lucide-react";
import { SUPPORT_TOPICS as topics, useSupportRequest } from "@/features/contact";
import { useProfile } from "@/shared/auth/profile";
import { useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { Button } from "@/components/common/Button";
import { Select, TextArea, TextInput } from "@/components/form";
import { Icon } from "@/components/icons";


/** Sends a support request through the /api/contact route (same checks, same honeypot) via the contact feature. */
export default function SupportForm() {
  const uid = useId();
  const profile = useProfile();
  const bookings = useMyBookings();

  const { control, status, submit, reset } = useSupportRequest(profile);

  if (status === "sent")
    return (
      <section className="panel p-6 text-center" aria-live="polite">
        <Icon icon={CircleCheck} size={40} className="mx-auto text-brand-text" />
        <h2 className="mt-3 text-lg font-bold">Request sent</h2>
        <p className="mt-1 text-sm text-muted-foreground">Our team will reply to your email soon.</p>
        <Button onClick={reset} variant="outline" className="mt-5">Send another request</Button>
      </section>
    );

  return (
    <form onSubmit={submit(focusFirstInvalid)} noValidate className="panel p-6" aria-labelledby={`${uid}-t`}>
      <h2 id={`${uid}-t`} className="text-lg font-bold">Raise a support request</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <TextInput control={control} name="name" label="Your name" autoComplete="name" />
        <TextInput control={control} name="email" label="Email" type="email" autoComplete="email" />
        <Select
          control={control}
          name="booking"
          label="Booking (optional)"
          placeholder="No booking"
          options={bookings.map((b) => ({ value: b.reference, label: `${b.reference} · ${b.routeTitle}` }))}
        />
        <Select control={control} name="topic" label="Topic" options={topics} />
      </div>

      <TextArea control={control} name="message" label="How can we help?" rows={4} maxLength={1800} className="mt-4" />

      {status === "error" && (
        <p role="alert" className="mt-4 text-sm text-destructive">We couldn’t send your request. Please try again or call us.</p>
      )}

      <Button type="submit" disabled={status === "sending"} className="mt-5 disabled:opacity-70">
        {status === "sending" ? "Sending…" : "Send request"}
        <Icon icon={Send} />
      </Button>
    </form>
  );
}
