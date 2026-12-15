// shared/api/client.ts: the shared HTTP core for the browser, plus the client for OUR /api routes.
// Built on the browser's native fetch. Components never call fetch themselves: they call a TanStack Query hook,
// the hook calls a service, the service calls a client.
//
// Two clients, same shape (get/post/put/patch/delete/upload), same ApiError on failure:
//   gocabxi  (shared/api/gocabxi-client.ts)  calls https://api.gocabxi.com directly with the login token. Auth uses it.
//   api      (this file)                  calls our /api routes, for features not yet moved:
//              customer / none -> /api/<path>   admin -> /api/console/<path> (the admin proxy)
import { APP_CONFIG } from "@/config/app.config";
import { ADMIN_HEADER, LOGIN_PATHS } from "@/config/auth";
import type {
  ApiRequest,
  FormFields,
  FormValue,
  QueryParams,
  RequestOptions,
  UploadOptions,
} from "@/shared/types/api.types";
import { ApiError, defaultMessage, messageFromBody } from "./api-error";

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

/** Sends the visitor to the right login page (customer pages come back afterwards via ?next=). */
export function goToLogin(scope: "customer" | "admin") {
  if (typeof window === "undefined") return;
  if (scope === "admin") return window.location.assign(LOGIN_PATHS.admin);
  const here = window.location.pathname + window.location.search;
  window.location.assign(`${LOGIN_PATHS.customer}?next=${encodeURIComponent(here)}`);
}

/** The body as JSON, or null if it is empty or not JSON. */
function parseBody(raw: string): unknown {
  if (raw === "") return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** "https://x/api/v1" + "/auth/me" -> "https://x/api/v1/auth/me" (exactly one slash between them). */
export function joinUrl(base: string, path: string): string {
  if (!base) return path;
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/**
 * One signal that aborts when the screen cancels the request (TanStack Query passes `signal`)
 * OR when the time limit is reached. `timedOut()` tells the two apart afterwards.
 */
function withTimeout(signal: AbortSignal | undefined, ms: number) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, ms);
  const onCancel = () => controller.abort(signal?.reason);
  if (signal?.aborted) onCancel();
  else signal?.addEventListener("abort", onCancel, { once: true });
  return {
    signal: controller.signal,
    timedOut: () => timedOut,
    done: () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onCancel);
    },
  };
}

/**
 * Sends one request with fetch and returns the parsed JSON (null when the answer is empty or not JSON).
 * Every failure becomes an ApiError (status 0 = network problem or timeout); a request cancelled by the
 * screen is re-thrown as it is, so TanStack Query ignores it. It never redirects: each client decides
 * what a 401 means. Shared by the /api client below and shared/api/gocabxi-client.ts.
 */
export async function send<T>(
  baseUrl: string,
  path: string,
  req: ApiRequest,
  extraHeaders: Record<string, string> = {},
): Promise<T> {
  // FormData is sent as it is: the browser sets "multipart/form-data" with the right boundary itself.
  // Anything else is sent as JSON.
  const isForm = typeof FormData !== "undefined" && req.body instanceof FormData;

  const headers: Record<string, string> = { Accept: "application/json", ...extraHeaders, ...(req.headers ?? {}) };
  if (req.body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  // The call is stopped after this many ms. Uploads default to a longer limit.
  const limit = withTimeout(req.signal, req.timeoutMs ?? (isForm ? APP_CONFIG.uploadTimeoutMs : APP_CONFIG.apiTimeoutMs));

  let res: Response;
  let raw: string;
  try {
    res = await fetch(joinUrl(baseUrl, withQuery(path, req.query)), {
      method: req.method ?? "GET",
      headers,
      body: req.body === undefined ? undefined : isForm ? (req.body as FormData) : JSON.stringify(req.body),
      signal: limit.signal,
      cache: "no-store", // TanStack Query is the cache; the browser's HTTP cache must not answer instead
    });
    raw = await res.text();
  } catch (e) {
    // Cancelled on purpose by the screen: not an error to show.
    if (req.signal?.aborted) throw e;
    // No answer at all: a timeout, or the network is down.
    throw new ApiError(0, limit.timedOut() ? "The server took too long to answer. Please try again." : defaultMessage(0));
  } finally {
    limit.done();
  }

  const data = res.status === 204 ? null : parseBody(raw);
  if (res.ok) return data as T;

  // The server answered with an error status (400, 401, 404, 429, 500 ...).
  // A 5xx message may hold server details, so it is never shown.
  const message = res.status < 500 ? messageFromBody(data) : "";
  throw new ApiError(res.status, message || defaultMessage(res.status), {
    retryAfter: Number(res.headers.get("retry-after")) || 0,
    data,
  });
}

/** Calls OUR /api routes (features not yet moved to the direct GoCabxi API).
 * Those routes cannot see the customer login (it is in the browser), so a customer 401 from them must not open
 * /login: the login page would see a valid login and come straight back, forever.
 */
export async function apiClient<T = unknown>(path: string, req: ApiRequest = {}): Promise<T> {
  const scope = req.scope ?? "customer";
  const base = scope === "admin" ? "/api/console" : "/api";
  const extra: Record<string, string> = {};
  if (scope === "admin" && (req.method ?? "GET") !== "GET") extra[ADMIN_HEADER] = "1";

  try {
    return await send<T>(base, path, req, extra);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && scope === "admin" && (req.redirectOn401 ?? true)) goToLogin("admin");
    throw e;
  }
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

export type RequestFn = <T>(path: string, req: ApiRequest) => Promise<T>;

/**
 * Builds the get / post / put / patch / delete / upload helpers on top of one request function,
 * so every client in the app has the same shape.
 */
export function createApi(request: RequestFn) {
  return {
    get: <T = unknown>(path: string, options: RequestOptions = {}) => request<T>(path, { ...options, method: "GET" }),

    post: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
      request<T>(path, { ...options, method: "POST", body }),

    put: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
      request<T>(path, { ...options, method: "PUT", body }),

    patch: <T = unknown>(path: string, body?: unknown, options: RequestOptions = {}) =>
      request<T>(path, { ...options, method: "PATCH", body }),

    /** A body is optional; most DELETE calls do not send one. */
    delete: <T = unknown>(path: string, options: RequestOptions & { body?: unknown } = {}) =>
      request<T>(path, { ...options, method: "DELETE" }),

    /** Sends files as multipart/form-data. Pass ready FormData, or a plain object to be converted. */
    upload: <T = unknown>(path: string, data: FormData | FormFields, options: UploadOptions = {}) =>
      request<T>(path, { ...options, method: options.method ?? "POST", body: data instanceof FormData ? data : toFormData(data) }),
  };
}

/**
 * Client for OUR /api routes. For the GoCabxi API itself use `gocabxi` from shared/api/gocabxi-client.ts.
 *
 *   api.get<City[]>("cities", { scope: "none", signal })
 *   api.post("contact", input, { scope: "none" })
 *   api.upload("documents", { type: "licence", file })
 *
 * Every method returns the parsed JSON (null for an empty answer) and throws an ApiError on failure.
 */
export const api = createApi(apiClient);
