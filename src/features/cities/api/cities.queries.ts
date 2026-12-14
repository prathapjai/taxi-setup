import { queryOptions } from "@tanstack/react-query";
import { APP_CONFIG } from "@/config/app.config";
import { queryKeys } from "@/shared/api/query-keys";
import { getCities } from "./cities.service";

export const cityQueries = {
  /** Cities rarely change, so they stay fresh longer than other data. */
  list: () =>
    queryOptions({
      queryKey: queryKeys.cities.list(),
      queryFn: ({ signal }) => getCities(signal),
      staleTime: APP_CONFIG.citiesStaleTimeMs,
    }),
};
