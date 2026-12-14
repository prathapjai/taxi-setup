"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type BaseSyntheticEvent } from "react";
import { useForm } from "react-hook-form";
import { contactFormSchema, supportRequestSchema, type ContactFormValues, type SupportRequestValues } from "../schemas/contact.schema";
import { serverFieldErrors } from "../api/contact.service";
import { useSendContactMessage } from "./use-contact";

export type SendStatus = "idle" | "sending" | "sent" | "error";

const EMPTY: ContactFormValues = { name: "", email: "", message: "", website: "" };

/**
 * The public contact form (react-hook-form + zod): fields, checks (browser, then the server's),
 * the honeypot and the send status. `onInvalid` runs when a field needs fixing (to focus it).
 */
export function useContactForm() {
  const [status, setStatus] = useState<SendStatus>("idle");
  const send = useSendContactMessage();
  const form = useForm<ContactFormValues>({ resolver: zodResolver(contactFormSchema), defaultValues: EMPTY });

  const submit = (onInvalid: (event?: BaseSyntheticEvent) => void) =>
    form.handleSubmit(async (values, event) => {
      setStatus("sending");
      try {
        await send.mutateAsync(values);
        setStatus("sent");
      } catch (err) {
        setStatus("error");
        // The server found a problem the browser missed.
        const fieldErrors = serverFieldErrors(err);
        if (!fieldErrors) return;
        for (const [name, message] of Object.entries(fieldErrors)) {
          if (message) form.setError(name as keyof ContactFormValues, { type: "server", message });
        }
        onInvalid(event);
      }
    }, (_errors, event) => onInvalid(event));

  const reset = () => {
    form.reset(EMPTY);
    setStatus("idle");
  };

  return {
    control: form.control,
    /** Only for the hidden honeypot box. */
    register: form.register,
    status,
    submit,
    reset,
  };
}

export const SUPPORT_TOPICS = ["Change or cancel a booking", "Payment or refund", "Driver or vehicle", "Invoice", "Something else"];

/**
 * The customer support form (react-hook-form + zod). `known` fills in the customer's name and email
 * once their saved profile loads, without overwriting anything they already typed.
 */
export function useSupportRequest(known: { name: string; email: string }) {
  const [status, setStatus] = useState<SendStatus>("idle");
  const send = useSendContactMessage();
  const form = useForm<SupportRequestValues>({
    resolver: zodResolver(supportRequestSchema),
    defaultValues: { name: "", email: "", message: "", topic: SUPPORT_TOPICS[0], booking: "" },
    values: { name: known.name, email: known.email, message: "", topic: SUPPORT_TOPICS[0], booking: "" },
    resetOptions: { keepDirtyValues: true },
  });

  const submit = (onInvalid: (event?: BaseSyntheticEvent) => void) =>
    form.handleSubmit(async (r) => {
      setStatus("sending");
      try {
        await send.mutateAsync({
          name: r.name,
          email: r.email,
          message: `Support request\nTopic: ${r.topic}\nBooking: ${r.booking || "none"}\n\n${r.message}`,
        });
        setStatus("sent");
      } catch {
        setStatus("error");
      }
    }, (_errors, event) => onInvalid(event));

  return {
    control: form.control,
    status,
    submit,
    reset: () => {
      form.resetField("message");
      setStatus("idle");
    },
  };
}
