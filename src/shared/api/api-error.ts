// shared/api/api-error.ts: ONE error type for every failed call, plus safe default messages.
// The message is always short and safe to show. Raw server text is never shown (guideline: error handling).
export class ApiError extends Error {
  readonly status: number; // 0 = network problem or timeout
  readonly retryAfter: number; // seconds, from a 429 answer
  readonly data: unknown;

  constructor(status: number, message: string, options: { retryAfter?: number; data?: unknown } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = options.retryAfter ?? 0;
    this.data = options.data;
  }
}

/** Messages for each status from the guideline's error table. */
export function defaultMessage(status: number): string {
  if (status === 0) return "Could not reach the server. Check your connection and try again.";
  if (status === 400) return "Please check the details you entered.";
  if (status === 401) return "Please log in to continue.";
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "We could not find what you asked for.";
  if (status === 409) return "This was already done or has changed. Please refresh and try again.";
  if (status === 413) return "This file is too large.";
  if (status === 415) return "This type of file is not supported.";
  if (status === 422) return "Some of the details are not valid.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  return "Something went wrong. Please try again.";
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

/** Turns anything thrown into a short message for the screen. */
export function errorMessage(e: unknown, fallback = defaultMessage(500)): string {
  return e instanceof ApiError && e.message ? e.message : fallback;
}

/** The API's own message from an error body (a string, or the first of a list). */
export function messageFromBody(data: unknown): string {
  if (data && typeof data === "object" && "message" in data) {
    const m = (data as { message: unknown }).message;
    if (typeof m === "string" && m) return m;
    if (Array.isArray(m) && typeof m[0] === "string") return m[0];
  }
  return "";
}
