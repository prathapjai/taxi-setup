// features/admin/rows.ts: turns whatever list the API returns into table rows.
// The API docs do not show list shapes, so this accepts a plain array OR an object that
// holds the array under a common name (items, data, results, rows).
// Pure code, no React.

export type Row = Record<string, unknown>;

const isObj = (v: unknown): v is Row => typeof v === "object" && v !== null && !Array.isArray(v);

export function extractRows(data: unknown): Row[] {
  if (Array.isArray(data)) return data.filter(isObj);
  if (isObj(data)) {
    for (const key of ["items", "data", "results", "rows"]) {
      const list = data[key];
      if (Array.isArray(list)) return list.filter(isObj);
    }
  }
  return [];
}

const isScalar = (v: unknown) => v === null || ["string", "number", "boolean"].includes(typeof v);

/** Columns to show: the preferred ones that exist, then other simple fields, up to `max`. */
export function pickColumns(rows: Row[], preferred: string[], max = 7): string[] {
  if (rows.length === 0) return [];
  const keys = new Set<string>();
  for (const r of rows.slice(0, 20)) Object.keys(r).forEach((k) => keys.add(k));

  const columns = preferred.filter((k) => keys.has(k));
  for (const k of keys) {
    if (columns.length >= max) break;
    if (columns.includes(k) || k === "id") continue;
    if (rows.every((r) => isScalar(r[k]) || r[k] === undefined)) columns.push(k);
  }
  return columns.slice(0, max);
}

/** "pickupAt" -> "Pickup at" */
export const humanize = (key: string) => {
  const s = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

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

export function countBy(rows: Row[], key: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const k = cell(r[key]);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}
