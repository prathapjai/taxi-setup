// config/endpoints.ts: every API path in the app, in one place.
//
// Two lists, because a call passes through two hops:
//   browser ──API_ROUTES──▶ our Next.js /api route ──GOCABXI_API──▶ https://api.gocabxi.com/api/v1
//
// If the GoCabxi API renames a path, change it here once.
const enc = encodeURIComponent;

/**
 * Paths the BROWSER calls, relative to our own /api/ (used with api.get/post/... in lib/api/client.ts).
 * Admin paths are relative to /api/console/ (the admin proxy, which only forwards paths in
 * features/admin/server/allowlist.ts).
 */
export const API_ROUTES = {
  auth: {
    requestOtp: "auth/otp/request",
    verifyOtp: "auth/otp/verify", // our route stores the login in httpOnly cookies
    me: "auth/me",
    logout: "auth/logout",
  },
  cities: {
    list: "cities",
  },
  bookings: {
    list: "bookings", // ?filter=upcoming|completed|cancelled
    create: "bookings", // needs an Idempotency-Key header
    one: (reference: string) => `bookings/${enc(reference)}`,
    cancel: (reference: string) => `bookings/${enc(reference)}/cancel`,
  },
  payments: {
    start: (reference: string) => `bookings/${enc(reference)}/payments`, // creates the Razorpay order
    verify: "payments/verify", // only the API's answer marks the booking paid
  },
  contact: {
    send: "contact",
  },
  admin: {
    // These two live under /api/, not /api/console/ (call them with scope "none").
    login: "console-auth/login",
    logout: "console-auth/logout",
    // Proxy paths, relative to /api/console/.
    bookings: "admin/bookings",
    booking: (reference: string) => `admin/bookings/${enc(reference)}`,
    bookingStatus: (reference: string) => `admin/bookings/${enc(reference)}/status`,
    payments: "admin/payments",
    settings: "admin/settings",
    pricingRules: "admin/pricing-rules",
    pricingPreview: "admin/pricing-rules/preview",
    cities: "admin/cities",
    vehicles: "admin/vehicle-categories",
    roles: "roles",
    permissions: "permissions",
  },
} as const;

/** Paths on the GoCabxi API, relative to {GOCABXI_API_URL}/api/v1. SERVER code only (routes, *.server.ts). */
export const GOCABXI_API = {
  health: "/health",
  cities: "/cities",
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
    me: "/auth/me",
  },
  bookings: {
    list: "/bookings",
    create: "/bookings",
    one: (reference: string) => `/bookings/${enc(reference)}`,
    cancel: (reference: string) => `/bookings/${enc(reference)}/cancel`,
    payments: (reference: string) => `/bookings/${enc(reference)}/payments`,
  },
  payments: {
    verify: "/payments/verify",
  },
  admin: {
    settings: "/admin/settings", // used to confirm an admin login really has admin rights
  },
} as const;
