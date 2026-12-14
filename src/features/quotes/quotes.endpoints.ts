// GoCabxi API paths (server side). Quotes are requested by server components, so these are API paths, not /api routes.
export const QUOTES_ENDPOINTS = {
  create: "/quotes",
  one: (id: string) => `/quotes/${encodeURIComponent(id)}`,
} as const;
