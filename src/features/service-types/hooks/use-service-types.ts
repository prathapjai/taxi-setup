"use client";

import { useQuery } from "@tanstack/react-query";
import type { LoadStatus } from "@/shared/types/common.types";
import { serviceTypeQueries } from "../api/service-types.queries";
import type { ServiceTypeInfo } from "../types/service-type.types";

/** Trip types from the GoCabxi API. Loaded once and shared by every form on the site (TanStack Query cache). */
export function useServiceTypes(): { serviceTypes: ServiceTypeInfo[]; status: LoadStatus; retry: () => void } {
  const q = useQuery(serviceTypeQueries.list());
  const status: LoadStatus = q.isPending ? "loading" : q.isError ? "error" : "ready";
  return { serviceTypes: q.data ?? [], status, retry: () => void q.refetch() };
}
