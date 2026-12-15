// SERVER service for quotes. Public calls (no login). Never import this from a "use client" file.
import { backend } from "@/shared/api/server/server-client";
import { defaultMessage, messageFromBody } from "@/shared/api/api-error";
import { GOCABXI_API } from "@/shared/endpoints";
import type { QuoteBody } from "../utils/build-quote-request";

export type QuoteResult = { ok: true; data: unknown } | { ok: false; status: number; message: string };

/** POST /quotes: ask for fares. */
export async function requestQuote(body: QuoteBody): Promise<QuoteResult> {
  try {
    const res = await backend(GOCABXI_API.quotes.create, { method: "POST", body: JSON.stringify(body) }, { auth: false });
    const data: unknown = await res.json().catch(() => null);
    if (res.ok) return { ok: true, data };
    const apiMessage = res.status < 500 ? messageFromBody(data) : "";
    return { ok: false, status: res.status, message: apiMessage || defaultMessage(res.status) };
  } catch {
    return { ok: false, status: 0, message: defaultMessage(0) };
  }
}

/** GET /quotes/{id}: read a quote again on the booking page. Returns null if it expired or is unknown. */
export async function fetchQuote(id: string): Promise<unknown | null> {
  try {
    const res = await backend(GOCABXI_API.quotes.one(id), {}, { auth: false });
    return res.ok ? await res.json().catch(() => null) : null;
  } catch {
    return null;
  }
}
