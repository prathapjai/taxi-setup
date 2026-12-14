"use client";

import { useQuery } from "@tanstack/react-query";
import { APP_CONFIG } from "@/config/app.config";
import type { LoadStatus } from "@/types/common.types";
import { getCities } from "../services/city.service";
import type { City } from "../types/city.types";

export const citiesKey = ["cities"] as const;

/** Cities from the GoCabxi API. Loaded once and shared by every form on the site (TanStack Query cache). */
export function useCities(): { cities: City[]; status: LoadStatus; retry: () => void } {
  const q = useQuery({
    queryKey: citiesKey,
    queryFn: ({ signal }) => getCities(signal),
    staleTime: APP_CONFIG.citiesStaleTimeMs,
  });
  const status: LoadStatus = q.isPending ? "loading" : q.isError ? "error" : "ready";
  return { cities: q.data ?? [], status, retry: () => void q.refetch() };
}
