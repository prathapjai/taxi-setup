// features/admin/allowlist.ts: the ONLY API calls the admin panel is allowed to make.
// The proxy route refuses everything that is not listed here, so a bug or a
// tampered browser request can never reach any other endpoint.
// Pure code, no Next.js imports, so it is easy to test.

export type Method = "GET" | "POST" | "PATCH";

const ID = "[A-Za-z0-9_-]{1,64}";
const rule = (method: Method, pattern: string) => ({ method, pattern: new RegExp(`^${pattern}$`) });

export const RULES = [
  rule("GET", "admin/settings"),
  rule("PATCH", "admin/settings"),

  rule("GET", "admin/service-types"),
  rule("PATCH", `admin/service-types/${ID}`),

  rule("GET", "admin/vehicle-categories"),
  rule("POST", "admin/vehicle-categories"),
  rule("GET", `admin/vehicle-categories/${ID}`),
  rule("PATCH", `admin/vehicle-categories/${ID}`),

  rule("GET", "admin/cities"),
  rule("POST", "admin/cities"),
  rule("GET", `admin/cities/${ID}`),
  rule("PATCH", `admin/cities/${ID}`),

  rule("GET", "admin/pricing-rules"),
  rule("POST", "admin/pricing-rules"),
  rule("POST", "admin/pricing-rules/preview"),
  rule("GET", `admin/pricing-rules/${ID}`),
  rule("PATCH", `admin/pricing-rules/${ID}`),

  rule("GET", "admin/bookings"),
  rule("GET", `admin/bookings/${ID}`),
  rule("POST", `admin/bookings/${ID}/status`),

  rule("GET", "admin/payments"),

  rule("GET", "roles"),
  rule("GET", `roles/${ID}/permissions`),
  rule("GET", "permissions"),
];

export function isAllowed(method: string, path: string): boolean {
  return RULES.some((r) => r.method === method && r.pattern.test(path));
}

/** Only these filters may be passed on in the address. Everything else is dropped. */
const QUERY_KEYS = ["reference", "mobile", "status", "from", "to", "serviceType", "vehicleCategoryId", "cityId"];

export function safeQuery(params: URLSearchParams): string {
  const out = new URLSearchParams();
  for (const key of QUERY_KEYS) {
    const v = params.get(key);
    if (v && v.length <= 100) out.set(key, v);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}
