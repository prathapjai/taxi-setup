// lib/api/client.ts: the ONE function the browser uses to call our /api routes.
// Components never call fetch or axios. They call a hook, the hook calls a service, the service calls this.
//   customer / none  ->  /api/<path>          (our route, which adds the login cookie and calls the GoCabxi API)
//   admin            ->  /api/console/<path>  (the admin proxy, which only allows listed calls)
//
// Built on axios. The browser only ever talks to OUR site, so the httpOnly login cookie is sent automatically.
// (The server side, lib/api/server-client.ts, keeps using fetch on purpose: it runs inside Next.js and reads cookies there.)
import axios, { AxiosError, type AxiosResponse } from "axios";
import { ADMIN_HEADER, APP_CONFIG } from "@/config/app.config";
import type { ApiRequest, QueryParams } from "@/types/api.types";
import { ApiError, defaultMessage, messageFromBody } from "./api-error";

/**
 * The shared axios instance. Settings that are the same for every call live here.
 *  - responseType "text" + transformResponse: we parse the JSON ourselves, so an empty (204) or
 *    non-JSON answer becomes `null` instead of an axios surprise.
 *  - validateStatus: any 2xx is success; everything else goes to our error mapping below.
 */
export const http = axios.create({
  headers: { Accept: "application/json" },
  responseType: "text",
  transformResponse: [(raw: unknown) => raw],
  validateStatus: (status) => status >= 200 && status < 300,
});

/** "bookings" + { filter: "upcoming" } -> "bookings?filter=upcoming". Empty values are left out. */
export function withQuery(path: string, query?: QueryParams): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const q = params.toString();
  if (!q) return path;
  return path.includes("?") ? `${path}&${q}` : `${path}?${q}`;
}

function goToLogin(scope: "customer" | "admin") {
  if (typeof window === "undefined") return;
  if (scope === "admin") return window.location.assign(APP_CONFIG.loginPath.admin);
  const here = window.location.pathname + window.location.search;
  window.location.assign(`${APP_CONFIG.loginPath.customer}?next=${encodeURIComponent(here)}`);
}

/** The body as JSON, or null if it is empty or not JSON. */
function parseBody(raw: unknown): unknown {
  if (typeof raw !== "string" || raw === "") return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function apiClient<T = unknown>(path: string, req: ApiRequest = {}): Promise<T> {
  const method = req.method ?? "GET";
  const scope = req.scope ?? "customer";
  const base = scope === "admin" ? "/api/console/" : "/api/";
  const url = base + withQuery(path, req.query);

  const headers: Record<string, string> = { ...(req.headers ?? {}) };
  if (req.body !== undefined) headers["Content-Type"] = "application/json";
  if (scope === "admin" && method !== "GET") headers[ADMIN_HEADER] = "1";

  let res: AxiosResponse<unknown>;
  try {
    res = await http.request({
      url,
      method,
      headers,
      data: req.body !== undefined ? JSON.stringify(req.body) : undefined,
      timeout: req.timeoutMs ?? APP_CONFIG.apiTimeoutMs, // axios stops the call after this many ms
      signal: req.signal, // a cancelled screen cancels its request
    });
  } catch (e) {
    if (axios.isCancel(e)) throw e; // cancelled on purpose: not an error to show

    const failed = e as AxiosError;
    if (failed.response) {
      // The server answered with an error status (400, 401, 404, 429, 500 ...).
      const status = failed.response.status;
      const data = parseBody(failed.response.data);

      const redirect = req.redirectOn401 ?? scope !== "none";
      if (status === 401 && redirect && scope !== "none") goToLogin(scope);

      throw new ApiError(status, messageFromBody(data) || defaultMessage(status), {
        retryAfter: Number(failed.response.headers?.["retry-after"]) || 0,
        data,
      });
    }

    // No answer at all: a timeout, or the network is down.
    const timedOut = failed.code === "ECONNABORTED" || failed.code === "ETIMEDOUT";
    throw new ApiError(0, timedOut ? "The server took too long to answer. Please try again." : defaultMessage(0));
  }

  return (res.status === 204 ? null : parseBody(res.data)) as T;
}
