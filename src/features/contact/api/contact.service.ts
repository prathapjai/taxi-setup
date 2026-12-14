// BROWSER service for the contact and support forms. Public call: no login needed.
import { api } from "@/shared/api/client";
import { isApiError } from "@/shared/api/api-error";
import type { ContactMessage, ContactMessageErrors } from "@/features/contact/utils/contact";
import { API_ROUTES } from "@/shared/endpoints";

/** `website` is the hidden honeypot field: real visitors leave it empty. */
export type ContactInput = ContactMessage & { website?: string };

export const sendContactMessage = (input: ContactInput) =>
  api.post<{ ok: boolean }>(API_ROUTES.contact.send, input, { scope: "none" });

/** Field errors the server found (HTTP 422 answers `{ errors: { email: "..." } }`), or null. */
export function serverFieldErrors(error: unknown): ContactMessageErrors | null {
  if (!isApiError(error) || error.status !== 422) return null;
  const data = error.data as { errors?: ContactMessageErrors } | null;
  return data?.errors ?? null;
}
