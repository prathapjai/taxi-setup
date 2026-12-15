// features/admin/utils/rows.ts: turns whatever list the API returns into table rows.
// The API docs do not show list shapes, so this accepts a plain array OR an object that
// holds the array under a common name (items, data, results, rows).
// Pure code, no React.
import { isObj } from "@/shared/utils/pick";
import { cell, isScalar } from "@/shared/utils/format-value";

export { cell };


export type Row = Record<string, unknown>;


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

export function countBy(rows: Row[], key: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const k = cell(r[key]);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}
