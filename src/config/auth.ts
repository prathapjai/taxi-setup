// config/auth.ts: login, session and OTP settings. No secrets here.

/** Admin changes must carry this header (value "1"); a page on another website cannot add it. */
export const ADMIN_HEADER = "x-gcx-admin";

/**
 * httpOnly login cookies, one pair per scope, so a customer login and an admin login never mix.
 * refreshMaxAge is in seconds. The access cookie lives as long as its token (read from the JWT).
 */
export const SESSION_COOKIES = {
  customer: { access: "gcx_access", refresh: "gcx_refresh", refreshMaxAge: 60 * 60 * 24 * 30 }, // 30 days
  admin: { access: "gcx_admin_access", refresh: "gcx_admin_refresh", refreshMaxAge: 60 * 60 * 24 * 7 }, // 7 days
} as const;

/**
 * "Signed in" marker cookies (value "1", never a token). The login itself is in localStorage, which the server
 * cannot read; src/proxy.ts uses these to redirect before a private page loads. Written by shared/auth/login-cookie.ts.
 */
export const SIGNED_IN_COOKIES = { customer: "gcx_signed_in", admin: "gcx_admin_signed_in" } as const;
/** Seconds. Renewed on every visit; 400 days is the longest browsers allow. */
export const SIGNED_IN_MAX_AGE = 60 * 60 * 24 * 400;
/** Added to the login address by src/proxy.ts (see useResumeLogin). */
export const RESUME_PARAM = "resume";

/** Where each login sends the visitor when the session has ended (HTTP 401). */
export const LOGIN_PATHS = { customer: "/login", admin: "/admin/login" } as const;

/** After login, only redirect back into these signed-in areas (blocks open redirects). */
export const SAFE_REDIRECT_PREFIXES = ["/customer", "/book", "/pay", "/payment"] as const;
export const DEFAULT_AFTER_LOGIN = "/customer";

/** Country code added to a 10-digit Indian mobile before it is sent to the API. */
export const DEFAULT_COUNTRY_CODE = "+91";

export const OTP_CONFIG = {
  /** Digits in a code. */
  length: 6,
  /** Wait before "Resend code" is allowed. */
  resendSeconds: 30,
  /** Wrong tries before the code is locked. */
  maxAttempts: 5,
  /** A code expires this long after it was sent. */
  ttlMs: 5 * 60_000,
  /** Demo mode only: accepted for every number until an SMS provider is connected. */
  demoCode: "123456",
} as const;
