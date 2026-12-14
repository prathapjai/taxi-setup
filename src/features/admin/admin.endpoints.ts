// Paths relative to /api/console/ (the admin proxy). The proxy only forwards paths in server/allowlist.ts.
export const ADMIN_ENDPOINTS = {
  login: "console-auth/login", // NOTE: this one lives under /api/, not /api/console/
  bookings: "admin/bookings",
  booking: (reference: string) => `admin/bookings/${encodeURIComponent(reference)}`,
  bookingStatus: (reference: string) => `admin/bookings/${encodeURIComponent(reference)}/status`,
  payments: "admin/payments",
  settings: "admin/settings",
  pricingRules: "admin/pricing-rules",
  pricingPreview: "admin/pricing-rules/preview",
  cities: "admin/cities",
  vehicles: "admin/vehicle-categories",
  roles: "roles",
  permissions: "permissions",
} as const;
