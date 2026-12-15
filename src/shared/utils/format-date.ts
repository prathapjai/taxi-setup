// shared/utils/format-date.ts: dates and times as text, and as <input type="date|datetime-local"> values.

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** 7 -> "07" */
export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Live API timestamps: ISO -> "22 Dec 2026, 7:00 pm" in India time, or "-" when missing/invalid. */
export const formatWhen = (iso: string | null | undefined) =>
  iso && !Number.isNaN(Date.parse(iso))
    ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })
    : "-";

/** "2026-10-20" -> "20-10-2026" */
export const formatDate = (iso: string) => iso.split("-").reverse().join("-");

/** "2026-10-22" -> "22 October 2026" (no time-zone surprises). */
export function formatDateLong(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

/** "2026-09-07" -> "September 7, 2026" (blog style, no time-zone surprises). */
export function formatPostDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

/** "17:30" -> "5:30 PM" */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${pad2(m)} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * A Date or ms timestamp -> "2026-10-20T18:35" (or "2026-10-20" with withTime = false),
 * in the visitor's local time zone. The format <input type="datetime-local"> / "date" expects. Browser-only.
 */
export function toLocalISO(value: Date | number, withTime = true) {
  const d = new Date(value);
  const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  return withTime ? `${day}T${pad2(d.getHours())}:${pad2(d.getMinutes())}` : day;
}
