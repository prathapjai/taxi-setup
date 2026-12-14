// config/app.config.ts: one place for app-wide constants (no secrets here).
export const APP_CONFIG = {
  /** A browser call that takes longer than this is stopped and shown as a timeout. */
  apiTimeoutMs: 15_000,
  /** TanStack Query: how long a loaded list counts as fresh before it is fetched again. */
  staleTimeMs: 30_000,
  /** Cities rarely change, so they are kept longer. */
  citiesStaleTimeMs: 5 * 60_000,
  /** Where each login sends the visitor when the session has ended (HTTP 401). */
  loginPath: { customer: "/login", admin: "/admin/login" },
} as const;

/** Admin changes (POST/PATCH) must carry this header; a page on another website cannot add it. */
export const ADMIN_HEADER = "x-gcx-admin";
