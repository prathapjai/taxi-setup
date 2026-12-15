// shared/api/query-keys.ts: every TanStack Query cache key in the app, in one place.
//
// Keys are lists, from broad to narrow: ["bookings"] > ["bookings", "list"] > ["bookings", "list", "upcoming"].
// Invalidating a broad key refreshes everything under it, so a mutation can say
// "bookings changed" without knowing which lists are on screen.
//
// Features import keys from here (never from another feature), so no feature depends on another.
import type { QueryParams } from "@/shared/types/api.types";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },

  cities: {
    all: ["cities"] as const,
    list: () => [...queryKeys.cities.all, "list"] as const,
  },

  serviceTypes: {
    all: ["service-types"] as const,
    list: () => [...queryKeys.serviceTypes.all, "list"] as const,
  },

  bookings: {
    all: ["bookings"] as const,
    lists: () => [...queryKeys.bookings.all, "list"] as const,
    list: (filter: string) => [...queryKeys.bookings.lists(), filter] as const,
    details: () => [...queryKeys.bookings.all, "detail"] as const,
    detail: (reference: string) => [...queryKeys.bookings.details(), reference] as const,
  },

  admin: {
    all: ["admin"] as const,
    /** Any admin list or record, by its proxy path and filters. */
    resource: (path: string, query?: QueryParams) => [...queryKeys.admin.all, path, query ?? null] as const,
  },
} as const;
