"use client";

import { useId } from "react";
import { focusFirstInvalid } from "@/shared/utils/focus-first-invalid";
import { CircleCheck, Send } from "lucide-react";
import { useContactForm } from "@/features/contact";
import { Button } from "@/components/common/Button";
import { TextArea, TextInput } from "@/components/form";

export default function ContactForm() {
  const uid = useId();

  const { control, register, status, submit, reset } = useContactForm();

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
      onSubmit={submit(focusFirstInvalid)}
      noValidate
      className="panel p-6 sm:p-7"
      aria-labelledby={`${uid}-title`}
    >
      <h2 id={`${uid}-title`} className="text-lg font-bold">
        Send us a message
      </h2>

      <div className="mt-5 space-y-4">
        <TextInput control={control} name="name" label="Name" autoComplete="name" placeholder="Your name" />
        <TextInput control={control} name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <TextArea control={control} name="message" label="Message" rows={5} maxLength={2000} placeholder="How can we help?" />

        {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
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
