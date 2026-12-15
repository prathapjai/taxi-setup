// shared/api/query-client.ts: the TanStack Query settings for the whole site.
import { isServer, MutationCache, QueryClient, type QueryKey } from "@tanstack/react-query";
import { APP_CONFIG } from "@/config/app.config";
import { ApiError } from "./api-error";

// Types for the whole app:
//  - `error` in useQuery/useMutation is an ApiError (shared/api/client.ts turns every failure into one).
//  - a mutation may list the cache keys it makes stale in `meta.invalidates` (see below).
declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError;
    mutationMeta: {
      /** Cache keys to refresh after this mutation succeeds, e.g. [queryKeys.bookings.all]. */
      invalidates?: readonly QueryKey[];
    };
  }
}

export function makeQueryClient() {
  return new QueryClient({
    // One rule for every mutation: after a success, refresh the keys it lists in meta.invalidates.
    // Returning the promise makes mutateAsync wait until the fresh data has loaded.
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _result, mutation, context) => {
        const keys = mutation.meta?.invalidates;
        if (!keys?.length) return;
        return Promise.all(keys.map((queryKey) => context.client.invalidateQueries({ queryKey })));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: APP_CONFIG.staleTimeMs,
        refetchOnWindowFocus: false,
        // Retry only problems that may pass (network, 5xx), at most twice. A 4xx will not change by asking again.
        retry: (count, error) => count < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
      },
      // Never repeat a change automatically: a booking or a payment must not be sent twice.
      mutations: { retry: false },
    },
  });
}

let browserClient: QueryClient | undefined;

/**
 * The query client to use.
 *  - Server: a new one for every request, so one visitor's data never reaches another.
 *    Use it in a server component to prefetch, then pass the cache down with <HydrationBoundary>.
 *  - Browser: one shared client for the tab, so code outside React (e.g. logout) can reach the cache.
 */
export function getQueryClient(): QueryClient {
  if (isServer) return makeQueryClient();
  return (browserClient ??= makeQueryClient());
}
