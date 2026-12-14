// Paths relative to /api/ (our routes).
export const PAYMENTS_ENDPOINTS = {
  start: (reference: string) => `bookings/${encodeURIComponent(reference)}/payments`, // POST: create the Razorpay order
  verify: "payments/verify", // POST: send Razorpay's proof; only the API's answer marks the booking paid
} as const;
