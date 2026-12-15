import { queryOptions } from "@tanstack/react-query";
import { APP_CONFIG } from "@/config/app.config";
import { queryKeys } from "@/shared/api/query-keys";
import { getServiceTypes } from "./service-types.service";

export const serviceTypeQueries = {
  /** Trip types rarely change, so they stay fresh longer than other data. */
  list: () =>
    queryOptions({
      queryKey: queryKeys.serviceTypes.list(),
      queryFn: ({ signal }) => getServiceTypes(signal),
      staleTime: APP_CONFIG.serviceTypesStaleTimeMs,
    }),
};
