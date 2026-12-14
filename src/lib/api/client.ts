// lib/api/client.ts: the ONE function the browser uses to call our /api routes.
// Components never call fetch or axios. They call a hook, the hook calls a service, the service calls this.
//   customer / none  ->  /api/<path>          (our route, which adds the login cookie and calls the GoCabxi API)
//   admin            ->  /api/console/<path>  (the admin proxy, which only allows listed calls)
//
// Built on axios. The browser only ever talks to OUR site, so the httpOnly login cookie is sent automatically.
// (The server side, lib/api/server-client.ts, keeps using fetch on purpose: it runs inside Next.js and reads cookies there.)
import axios, { AxiosError, type AxiosResponse } from "axios";
import { APP_CONFIG } from "@/config/app.config";
import { ADMIN_HEADER, LOGIN_PATHS } from "@/config/auth";
import type {
  ApiRequest,
  FormFields,
  FormValue,
  QueryParams,
  RequestOptions,
  UploadOptions,
} from "@/types/api.types";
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
  if (scope === "admin") return window.location.assign(LOGIN_PATHS.admin);
  const here = window.location.pathname + window.location.search;
  window.location.assign(`${LOGIN_PATHS.customer}?next=${encodeURIComponent(here)}`);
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

  // FormData is sent as it is: the browser sets "multipart/form-data" with the right boundary itself.
  // Anything else is sent as JSON.
  const isForm = typeof FormData !== "undefined" && req.body instanceof FormData;

  const headers: Record<string, string> = { ...(req.headers ?? {}) };
  if (req.body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (scope === "admin" && method !== "GET") headers[ADMIN_HEADER] = "1";

  const onProgress = req.onUploadProgress;

  let res: AxiosResponse<unknown>;
  try {
    res = await http.request({
      url,
      method,
      headers,
      data: req.body === undefined ? undefined : isForm ? req.body : JSON.stringify(req.body),
      // axios stops the call after this many ms. Uploads default to a longer limit.
      timeout: req.timeoutMs ?? (isForm ? APP_CONFIG.uploadTimeoutMs : APP_CONFIG.apiTimeoutMs),
      signal: req.signal, // a cancelled screen cancels its request
      onUploadProgress: onProgress
        ? (e) => onProgress(e.total ? Math.min(100, Math.round((e.loaded / e.total) * 100)) : 0)
        : undefined,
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

/**
 * Builds FormData from a plain object.
 *   { title: "Licence", file: someFile, tags: ["a", "b"] }
 * - Blob/File values are added as files (a File keeps its name).
 * - Numbers and booleans are sent as text.
 * - A list adds the same field once per item.
 * - null and undefined are left out.
 */
export function toFormData(fields: FormFields): FormData {
  const form = new FormData();
  const add = (key: string, value: FormValue) => {
    if (value === null || value === undefined) return;
    if (value instanceof Blob) form.append(key, value);
    else form.append(key, String(value));
  };
  for (const [key, value] of Object.entries(fields)) {
    if (Array.isArray(value)) value.forEach((v) => add(key, v));
    else add(key, value);
  }
  return form;
}

/**
 * The reusable HTTP client. Services call these, never axios or fetch.
 *
 *   api.get<Booking[]>("bookings", { query: { filter: "upcoming" }, signal })
 *   api.post<Booking>("bookings", input, { headers: { "Idempotency-Key": key } })
 *   api.put("profile", profile)
 *   api.patch("admin/cities/blr", { active: false }, { scope: "admin" })
 *   api.delete("notifications/42")
 *   api.upload("documents", { type: "licence", file }, { onUploadProgress: setPercent })
 *
 * Every method returns the parsed JSON (null for an empty answer) and throws an ApiError on failure.
 */
export const api = {
  get: <T = unknown>(path: string, options: RequestOptions = {}) =>
    apiClient<T>(path, { ...options, method: "GET" }),

  post: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
    apiClient<T>(path, { ...options, method: "POST", body }),

  put: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
    apiClient<T>(path, { ...options, method: "PUT", body }),

  patch: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
    apiClient<T>(path, { ...options, method: "PATCH", body }),

  /** A body is optional; most DELETE calls do not send one. */
  delete: <T = unknown>(path: string, options: RequestOptions & { body?: unknown } = {}) =>
    apiClient<T>(path, { ...options, method: "DELETE" }),

  /** Sends files as multipart/form-data. Pass ready FormData, or a plain object to be converted. */
  upload: <T = unknown>(path: string, data: FormData | FormFields, options: UploadOptions = {}) =>
    apiClient<T>(path, {
      ...options,
      method: options.method ?? "POST",
      body: data instanceof FormData ? data : toFormData(data),
    }),
};
