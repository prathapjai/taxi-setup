// config/app.config.ts: timing and size limits for API calls and the TanStack Query cache (no secrets here).
export const APP_CONFIG = {
  /** A browser call that takes longer than this is stopped and shown as a timeout. */
  apiTimeoutMs: 15_000,
  /** Uploads send whole files, so they get longer before timing out. */
  uploadTimeoutMs: 120_000,
  /** Largest upload an /api route will accept and forward (10 MB). */
  maxUploadBytes: 10 * 1024 * 1024,
  /** TanStack Query: how long a loaded list counts as fresh before it is fetched again. */
  staleTimeMs: 30_000,
  /** Cities rarely change, so they are kept longer. */
  citiesStaleTimeMs: 5 * 60_000,
  serviceTypesStaleTimeMs: 5 * 60_000,
} as const;
