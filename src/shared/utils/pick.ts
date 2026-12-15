// shared/utils/pick.ts: reads a value from an API object that may use one of several field names.
// The API docs do not show response shapes, so screens look under the likely names.
// Once you see the real names (use the "Raw data" boxes), keep only the right one in each list.
export type Json = Record<string, unknown>;

export const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

export const get = (o: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((acc, k) => (isObj(acc) ? acc[k] : undefined), o);

export function pick(o: unknown, paths: string[]): unknown {
  for (const p of paths) {
    const v = get(o, p);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

export const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};
export const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
