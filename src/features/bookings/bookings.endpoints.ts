// Paths are relative to /api/ (our routes). Each one calls the GoCabxi API with the customer's login cookie.
const ref = (r: string) => encodeURIComponent(r);

export const BOOKINGS_ENDPOINTS = {
  list: "bookings", // GET  /api/v1/bookings?filter=upcoming|completed|cancelled
  create: "bookings", // POST /api/v1/bookings (needs an Idempotency-Key header)
  one: (reference: string) => `bookings/${ref(reference)}`,
  cancel: (reference: string) => `bookings/${ref(reference)}/cancel`,
} as const;
