import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { getMe, requestOtp, verifyOtp } from "./auth.service";

export const authQueries = {
  /** The logged-in customer. A 401 just means "not logged in", so it is not retried. */
  me: () =>
    queryOptions({
      queryKey: queryKeys.auth.me(),
      queryFn: ({ signal }) => getMe(signal),
      retry: false,
    }),
};

export const authMutations = {
  sendOtp: () => mutationOptions({ mutationFn: requestOtp }),
  /** A new login changes who "me" is. */
  verifyOtp: () => mutationOptions({ mutationFn: verifyOtp, meta: { invalidates: [queryKeys.auth.all] } }),
};
