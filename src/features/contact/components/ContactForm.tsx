"use client";

import { useId, useRef } from "react";
import { CircleCheck, Send } from "lucide-react";
import { useContactForm } from "@/features/contact";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

const labelClass = "text-sm font-medium";
const inputClass =
  "mt-2 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-subtle focus:border-brand focus-visible:ring-2 focus-visible:ring-ring/30 aria-[invalid=true]:border-destructive";

export default function ContactForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const { values, errors, status, change, website, setWebsite, submit, reset } = useContactForm();

  const onChange = (key: "name" | "email" | "message") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    change(key, e.target.value);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(await submit())) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    }
  };

  if (status === "sent") {
    return (
      <section className="panel p-6 text-center sm:p-8" aria-live="polite">
        <CircleCheck
          size={44}
          className="mx-auto text-brand-text"
          aria-hidden="true"
        />
        <h2 className="mt-4 text-lg font-bold">Message sent</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Thanks for reaching out. Our team will get back to you soon.
        </p>
        <Button onClick={reset} variant="outline" className="mt-6 h-11">
          Send another message
        </Button>
      </section>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="panel p-6 sm:p-7"
      aria-labelledby={`${uid}-title`}
    >
      <h2 id={`${uid}-title`} className="text-lg font-bold">
        Send us a message
      </h2>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor={`${uid}-name`} className={labelClass}>
            Name
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={onChange("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
            className={`${inputClass} h-10`}
          />
          {errors.name && (
            <FormError id={`${uid}-name-err`}>
              {errors.name}
            </FormError>
          )}
        </div>

        <div>
          <label htmlFor={`${uid}-email`} className={labelClass}>
            Email
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={onChange("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${uid}-email-err` : undefined}
            className={`${inputClass} h-10`}
          />
          {errors.email && (
            <FormError id={`${uid}-email-err`}>
              {errors.email}
            </FormError>
          )}
        </div>

        <div>
          <label htmlFor={`${uid}-message`} className={labelClass}>
            Message
          </label>
          <textarea
            id={`${uid}-message`}
            rows={5}
            placeholder="How can we help?"
            value={values.message}
            onChange={onChange("message")}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? `${uid}-message-err` : undefined}
            className={`${inputClass} min-h-32 resize-y py-2`}
          />
          {errors.message && (
            <FormError id={`${uid}-message-err`}>
              {errors.message}
            </FormError>
          )}
        </div>

        {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>
      </div>

      {status === "error" && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          We couldn’t send your message. Please check the fields or try again.
        </p>
      )}

      <Button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 h-11 disabled:opacity-70"
      >
        {status === "sending" ? "Sending…" : "Send message"}
        <Send size={16} aria-hidden="true" />
      </Button>
    </form>
  );
}
