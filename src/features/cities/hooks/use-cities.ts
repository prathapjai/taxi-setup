"use client";

import { useQuery } from "@tanstack/react-query";
import type { LoadStatus } from "@/shared/types/common.types";
import { cityQueries } from "../api/cities.queries";
import type { City } from "../types/city.types";

/** Cities from the GoCabxi API. Loaded once and shared by every form on the site (TanStack Query cache). */
export function useCities(): { cities: City[]; status: LoadStatus; retry: () => void } {
  const q = useQuery(cityQueries.list());
  const status: LoadStatus = q.isPending ? "loading" : q.isError ? "error" : "ready";
  return { cities: q.data ?? [], status, retry: () => void q.refetch() };
}
