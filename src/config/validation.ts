// config/validation.ts: patterns and limits for checking what people type. Used by forms AND by /api routes.

export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  /** 10-digit Indian mobile, starting 6–9. */
  mobileIndia: /^[6-9]\d{9}$/,
  /** International format the GoCabxi API requires, e.g. +919876543210. */
  mobileIntl: /^\+\d{8,15}$/,
  /** An OTP as the API accepts it. */
  otpCode: /^\d{4,8}$/,
  /** Any booking reference the API may send (checked by our /api routes before calling the API). */
  bookingReference: /^[A-Za-z0-9-]{4,30}$/,
  /** What a customer types on the Track Ride page: GCX + 6 digits (spec). The old GCB-2026-12345 format still works for older bookings. */
  trackReference: /^(GCX\d{6}|GCB-\d{4}-\d{5})$/,
  /** Quote and vehicle-category ids are UUIDs. */
  uuid: /^[0-9a-fA-F-]{36}$/,
  gstin: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
} as const;

export const LIMITS = {
  /** Special instructions on the booking form. */
  instructionsMax: 300,
} as const;
