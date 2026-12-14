// shared/utils/search-params.ts: reading Next.js searchParams, where a key can appear once, many times or not at all.

/** ?a=1 -> "1", ?a=1&a=2 -> "1", missing -> undefined. */
export const firstParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
