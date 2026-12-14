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
  /** Uploads only: called with 0–100 as the file is sent. */
  onUploadProgress?: (percent: number) => void;
};

/** Options for the api.get / api.post / ... helpers: everything except the method and body, which they set. */
export type RequestOptions = Omit<ApiRequest, "method" | "body">;

/** One form field: text, a number/boolean (sent as text), a file, or a list of these (sent as repeated fields). */
export type FormValue = string | number | boolean | Blob | null | undefined;
export type FormFields = Record<string, FormValue | FormValue[]>;

export type UploadOptions = RequestOptions & {
  /** Default POST. Some endpoints replace a file with PUT or PATCH. */
  method?: Extract<HttpMethod, "POST" | "PUT" | "PATCH">;
};
