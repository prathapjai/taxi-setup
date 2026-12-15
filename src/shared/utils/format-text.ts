// shared/utils/format-text.ts: small text helpers for display.

/** "Asha Kumar" -> "AK" (at most two letters). */
export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** API values to words: "pending_payment" -> "pending payment". */
export const humanize = (value: string) => value.replace(/_/g, " ");

/** Field names to headings: "pickupAt" -> "Pickup at", "service_type" -> "Service type". */
export const labelFromKey = (key: string) => {
  const s = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};
