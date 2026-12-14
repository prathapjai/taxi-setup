// lib/api/query-client.ts: the TanStack Query settings for the whole site.
import { QueryClient } from "@tanstack/react-query";
import { APP_CONFIG } from "@/config/app.config";
import { ApiError } from "./api-error";

export function makeQueryClient() {
  return new QueryClient({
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
