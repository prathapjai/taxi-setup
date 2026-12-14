// types/api.types.ts: how every call to OUR /api routes is described.
export type ApiScope = "customer" | "admin" | "none";
export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

export type ApiRequest = {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  query?: QueryParams;
  /** Which login the call belongs to. "none" = public call (login, cities, quotes). Default "customer". */
  scope?: ApiScope;
  /** On 401, send the visitor to the login page. Default: true for customer/admin, false for "none". */
  redirectOn401?: boolean;
  /** Passed by TanStack Query so a cancelled screen cancels its request. */
  signal?: AbortSignal;
  timeoutMs?: number;
};
