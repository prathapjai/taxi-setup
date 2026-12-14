"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryParams } from "@/types/api.types";
import { errorMessage } from "@/lib/api/api-error";
import { adminGet, adminLogin, adminPatch, adminPost } from "../services/admin.service";
import { extractRows, type Row } from "../utils/rows";

const EMPTY: Row[] = [];

/**
 * Loads one admin list or record.
 *   const { rows, data, loading, error, reload } = useAdminQuery("admin/cities")
 * Pass null as the path to skip loading.
 */
export function useAdminQuery(path: string | null, query?: QueryParams) {
  const q = useQuery({
    queryKey: ["admin", path, query ?? null],
    queryFn: ({ signal }) => adminGet(path as string, query, signal),
    enabled: path !== null,
  });
  return {
    loading: path !== null && q.isPending,
    data: q.data ?? null,
    rows: q.data ? extractRows(q.data) : EMPTY,
    error: q.isError ? errorMessage(q.error) : "",
    reload: () => void q.refetch(),
  };
}

/** Create (POST) or edit (PATCH) a record, then refresh every admin list. */
export function useAdminSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ method, path, body }: { method: "POST" | "PATCH"; path: string; body: unknown }) =>
      method === "POST" ? adminPost(path, body) : adminPatch(path, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

/** A calculation or action that should not refresh lists (e.g. fare preview). */
export const useAdminAction = () => useMutation({ mutationFn: ({ path, body }: { path: string; body: unknown }) => adminPost(path, body) });

export const useAdminLogin = () =>
  useMutation({ mutationFn: ({ identifier, password }: { identifier: string; password: string }) => adminLogin(identifier.trim(), password) });
