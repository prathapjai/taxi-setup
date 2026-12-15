// shared/endpoints/gocabxi.ts: paths on the GoCabxi API (https://api.gocabxi.com/api/docs).
// The browser calls these DIRECTLY with `gocabxi` from shared/api/gocabxi-client.ts.
// If the API renames a path, change it here once.
const enc = encodeURIComponent;

/** Paths on the GoCabxi API, relative to /api/v1 (see GOCABXI_API_BASE_URL in config/env.ts). Matches https://api.gocabxi.com/api/docs. */
export const GOCABXI_API = {
  health: "/health",
  cities: "/cities",
  serviceTypes: "/service-types", // trip types: one way, round trip, airport, local rental
  quotes: {
    create: "/quotes",
    one: (id: string) => `/quotes/${enc(id)}`,
  },
  auth: {
    requestOtp: "/auth/otp/request",
    verifyOtp: "/auth/otp/verify",
    login: "/auth/login", // admin password login
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    logoutAll: "/auth/logout-all",
    me: "/auth/me",
  },
  bookings: {
    list: "/bookings", // ?filter=upcoming|completed|cancelled
    create: "/bookings", // send an Idempotency-Key header
    one: (reference: string) => `/bookings/${enc(reference)}`,
    cancel: (reference: string) => `/bookings/${enc(reference)}/cancel`,
    payments: (reference: string) => `/bookings/${enc(reference)}/payments`, // POST creates the Razorpay order
  },
  payments: {
    verify: "/payments/verify", // only the API's answer marks the booking paid
  },
  admin: {
    settings: "/admin/settings", // used to confirm an admin login really has admin rights
  },
} as const;
