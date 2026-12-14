"use client";

import { useId, useRef } from "react";
import { CircleCheck, Send } from "lucide-react";
import Field from "@/components/common/Field";
import { SUPPORT_TOPICS as topics, useSupportRequest } from "@/features/contact";
import { useProfile } from "@/shared/auth/profile";
import { useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";


/** Sends a support request through the /api/contact route (same checks, same honeypot) via the contact feature. */
export default function SupportForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const profile = useProfile();
  const bookings = useMyBookings();

  const { errors, status, submit, reset } = useSupportRequest();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const read = (k: string) => String(f.get(k) ?? "");
    const ok = await submit({ name: read("name"), email: read("email"), message: read("message"), topic: read("topic"), booking: read("booking") });
    if (!ok) requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
  };

  if (status === "sent")
    return (
      <section className="panel p-6 text-center" aria-live="polite">
        <CircleCheck size={40} className="mx-auto text-brand-text" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold">Request sent</h2>
        <p className="mt-1 text-sm text-muted-foreground">Our team will reply to your email soon.</p>
        <Button onClick={reset} variant="outline" className="mt-5">Send another request</Button>
      </section>
    );

  // key remounts the form once the saved profile loads, so the defaults are filled in.
  return (
    <form ref={formRef} key={profile.name + profile.email} onSubmit={onSubmit} noValidate className="panel p-6" aria-labelledby={`${uid}-t`}>
      <h2 id={`${uid}-t`} className="text-lg font-bold">Raise a support request</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errors.name}>
          <input name="name" defaultValue={profile.name} autoComplete="name" aria-invalid={errors.name ? true : undefined} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input name="email" type="email" defaultValue={profile.email} autoComplete="email" aria-invalid={errors.email ? true : undefined} />
        </Field>
        <Field label="Booking (optional)" select>
          <select name="booking" defaultValue="">
            <option value="">No booking</option>
            {bookings.map((b) => (
              <option key={b.reference} value={b.reference}>{b.reference} · {b.routeTitle}</option>
            ))}
          </select>
        </Field>
        <Field label="Topic" select>
          <select name="topic" defaultValue={topics[0]}>
            {topics.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
      </div>

      <div className="mt-4">
        <label htmlFor={`${uid}-m`} className="field-label">How can we help?</label>
        <div className="field-control">
          <textarea id={`${uid}-m`} name="message" rows={4} maxLength={1800} aria-invalid={errors.message ? true : undefined} className="h-auto min-h-28 py-2" />
        </div>
        {errors.message && <FormError as="span">{errors.message}</FormError>}
      </div>

      {status === "error" && (
        <p role="alert" className="mt-4 text-sm text-destructive">We couldn’t send your request. Please try again or call us.</p>
      )}

      <Button type="submit" disabled={status === "sending"} className="mt-5 disabled:opacity-70">
        {status === "sending" ? "Sending…" : "Send request"}
        <Send size={16} aria-hidden="true" />
      </Button>
    </form>
  );
}
