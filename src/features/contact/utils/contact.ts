import { contactMessageSchema } from "../schemas/contact.schema";

/** Shared by the contact form (browser) AND the /api/contact route (server). The rules live in contactMessageSchema. */

export type ContactMessage = { name: string; email: string; message: string };
export type ContactMessageErrors = Partial<Record<keyof ContactMessage, string>>;

/** The first problem with each field, or {} when the message is fine. */
export function validateContactMessage(v: ContactMessage): ContactMessageErrors {
  const result = contactMessageSchema.safeParse(v);
  const e: ContactMessageErrors = {};
  if (result.success) return e;
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactMessage;
    e[key] ??= issue.message;
  }
  return e;
}
