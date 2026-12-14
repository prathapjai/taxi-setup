"use client";

import { useState } from "react";
import { validateContactMessage, type ContactMessage, type ContactMessageErrors } from "../utils/contact";
import { serverFieldErrors } from "../api/contact.service";
import { useSendContactMessage } from "./use-contact";

export type SendStatus = "idle" | "sending" | "sent" | "error";

const EMPTY: ContactMessage = { name: "", email: "", message: "" };

/** The public contact form: values, validation (browser, then server), honeypot and send status. */
export function useContactForm() {
  const [values, setValues] = useState<ContactMessage>(EMPTY);
  const [website, setWebsite] = useState(""); // honeypot: real visitors never see it
  const [errors, setErrors] = useState<ContactMessageErrors>({});
  const [status, setStatus] = useState<SendStatus>("idle");
  const send = useSendContactMessage();

  const change = (key: keyof ContactMessage, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /** Sends the message. Resolves false when a field needs fixing, so the form can focus it. */
  const submit = async (): Promise<boolean> => {
    const found = validateContactMessage(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    setStatus("sending");
    try {
      await send.mutateAsync({ ...values, website });
      setStatus("sent");
      return true;
    } catch (err) {
      setStatus("error");
      // The server found a problem the browser missed.
      const fieldErrors = serverFieldErrors(err);
      if (!fieldErrors) return true;
      setErrors(fieldErrors);
      return false;
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setStatus("idle");
  };

  return { values, errors, status, change, website, setWebsite, submit, reset };
}

export const SUPPORT_TOPICS = ["Change or cancel a booking", "Payment or refund", "Driver or vehicle", "Invoice", "Something else"];

export type SupportRequest = { name: string; email: string; message: string; topic: string; booking: string };

/** The customer support form: validates and sends the request through the contact API. */
export function useSupportRequest() {
  const [errors, setErrors] = useState<ContactMessageErrors>({});
  const [status, setStatus] = useState<SendStatus>("idle");
  const send = useSendContactMessage();

  /** Resolves false when a field needs fixing, so the form can focus it. */
  const submit = async (r: SupportRequest): Promise<boolean> => {
    const name = r.name.trim();
    const email = r.email.trim();
    const text = r.message.trim();
    const found = validateContactMessage({ name, email, message: text });
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    setStatus("sending");
    try {
      await send.mutateAsync({
        name,
        email,
        message: `Support request\nTopic: ${r.topic}\nBooking: ${r.booking || "none"}\n\n${text}`,
      });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
    return true;
  };

  return { errors, status, submit, reset: () => setStatus("idle") };
}
