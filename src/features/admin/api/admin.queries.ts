import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import type { QueryParams } from "@/shared/types/api.types";
import { adminGet, adminLogin, adminPatch, adminPost } from "./admin.service";

export type AdminSaveInput = { method: "POST" | "PATCH"; path: string; body: unknown };

export const adminQueries = {
  /** Any admin list or record, by its proxy path (e.g. "admin/cities") and optional filters. */
  resource: (path: string, query?: QueryParams) =>
    queryOptions({
      queryKey: queryKeys.admin.resource(path, query),
      queryFn: ({ signal }) => adminGet(path, query, signal),
    }),
};

export const adminMutations = {
  /** Create (POST) or edit (PATCH) a record, then refresh every admin list. */
  save: () =>
    mutationOptions({
      mutationFn: ({ method, path, body }: AdminSaveInput) => (method === "POST" ? adminPost(path, body) : adminPatch(path, body)),
      meta: { invalidates: [queryKeys.admin.all] },
    }),

  /** A calculation or action that does not change any list (e.g. fare preview). */
  action: () => mutationOptions({ mutationFn: ({ path, body }: { path: string; body: unknown }) => adminPost(path, body) }),

  login: () =>
    mutationOptions({
      mutationFn: ({ identifier, password }: { identifier: string; password: string }) => adminLogin(identifier.trim(), password),
    }),
};
