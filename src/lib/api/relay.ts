// lib/server/relay.ts (v2): small helpers every API route uses.
// Rule: the browser only ever sees a short, safe message. Details go to the server log.
// SERVER ONLY.
import { hasSession, type Scope } from "@/lib/auth/session";
import { APP_CONFIG } from "@/config/app.config";
import { defaultMessage } from "./api-error";

export const GENERIC = "Something went wrong. Please try again.";

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

export const reply = (message: string, status: number, headers?: HeadersInit) =>
  Response.json({ message }, { status, headers });

/** Runs a route. Any unexpected crash is logged here and answered with a generic message. */
export async function handle(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (e) {
    console.error("[api] route failed:", e instanceof Error ? e.message : "unknown error");
    return reply(GENERIC, 500);
  }
}

/** Reads the JSON body of a request. Returns null if it is missing or not an object. */
export async function readBody(req: Request): Promise<Json | null> {
  try {
    const body: unknown = await req.json();
    return isObj(body) ? body : null;
  } catch {
    return null;
  }
}

/**
 * Reads an upload (multipart/form-data) so a route can pass it on: backend(path, { method: "POST", body: form }).
 * Returns a Response to send back when the upload is refused (too large, or not a form), otherwise the FormData.
 */
export async function readForm(req: Request, maxBytes = APP_CONFIG.maxUploadBytes): Promise<FormData | Response> {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
    return reply("Please choose a file to upload.", 415);
  }
  // Refuse early when the size is declared, then check the real size, since the header can be missing or wrong.
  const declared = Number(req.headers.get("content-length"));
  if (declared > maxBytes) return reply(defaultMessage(413), 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return reply("Invalid request.", 400);
  }
  let total = 0;
  for (const value of form.values()) total += typeof value === "string" ? new TextEncoder().encode(value).length : value.size;
  return total > maxBytes ? reply(defaultMessage(413), 413) : form;
}

/** Answers 401 when nobody is logged in. Returns null when the visitor has a session. */
export async function requireSession(scope: Scope = "customer"): Promise<Response | null> {
  return (await hasSession(scope)) ? null : reply("Please log in to continue.", 401);
}

/** The API's own message for a client error, as a plain string. */
function apiMessage(data: unknown): string {
  if (isObj(data)) {
    if (typeof data.message === "string") return data.message;
    if (Array.isArray(data.message) && typeof data.message[0] === "string") return data.message[0];
  }
  return "Your request could not be completed.";
}

/**
 * Passes the API's answer on to the browser.
 * Success: sent as it is. Client errors (4xx): only the API's message. Server errors (5xx): a generic message.
 * Pass `data` if you already read the body.
 */
export async function relay(res: Response, data?: unknown): Promise<Response> {
  if (res.status === 204) return new Response(null, { status: 204 });

  const body = data !== undefined ? data : await res.json().catch(() => null);

  if (res.ok) return Response.json(body ?? {}, { status: res.status });

  if (res.status >= 500) {
    console.error("[api] upstream error, status", res.status);
    return reply(GENERIC, 502);
  }

  const retry = res.headers.get("retry-after");
  return reply(apiMessage(body), res.status, retry ? { "Retry-After": retry } : undefined);
}

/** Turns any value into a map of field names and types, so no secret value is ever shown. */
export function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.length ? [shape(v[0])] : [];
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
  return v === null ? "null" : typeof v;
}

