// Any API value as short display text (table cells, key/value lists).
import { isObj } from "./pick";

export const isScalar = (v: unknown) => v === null || ["string", "number", "boolean"].includes(typeof v);

/** One value as text for a table cell. */
export function cell(v: unknown): string {
  if (v === null || v === undefined || v === "") return "-";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number" || typeof v === "string") return String(v);
  if (Array.isArray(v)) return v.length ? v.map((x) => (isScalar(x) ? String(x) : cell(x))).join(", ") : "-";
  if (isObj(v)) {
    for (const k of ["name", "label", "reference", "title", "id"]) if (typeof v[k] === "string") return v[k] as string;
    return JSON.stringify(v).slice(0, 60);
  }
  return String(v);
}
