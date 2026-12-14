// shared/endpoints/app-routes.ts: this repo's OWN /api routes, for features not yet moved to the direct GoCabxi API.
// Called with `api` from shared/api/client.ts. Delete each entry when its feature moves to GOCABXI_API.
const enc = encodeURIComponent;

/**
 * Paths the BROWSER calls, relative to our own /api/ (used with api.get/post/... in shared/api/client.ts).
 * Admin paths are relative to /api/console/ (the admin proxy, which only forwards paths in
 * features/admin/server/allowlist.ts).
 */
export const API_ROUTES = {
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
