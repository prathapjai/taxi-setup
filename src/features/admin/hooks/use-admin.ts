"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import type { QueryParams } from "@/shared/types/api.types";
import { errorMessage } from "@/shared/api/api-error";
import { adminMutations, adminQueries } from "../api/admin.queries";
import { extractRows, type Row } from "../utils/rows";

const EMPTY: Row[] = [];

/**
 * Loads one admin list or record.
 *   const { rows, data, loading, error, reload } = useAdminQuery("admin/cities")
 * Pass null as the path to skip loading.
 */
export function useAdminQuery(path: string | null, query?: QueryParams) {
  const q = useQuery({ ...adminQueries.resource(path ?? "", query), enabled: path !== null });
  return {
    loading: path !== null && q.isPending,
    data: q.data ?? null,
    rows: q.data ? extractRows(q.data) : EMPTY,
    error: q.isError ? errorMessage(q.error) : "",
    reload: () => void q.refetch(),
  };
}

/** Create (POST) or edit (PATCH) a record, then refresh every admin list. */
export const useAdminSave = () => useMutation(adminMutations.save());

/** A calculation or action that should not refresh lists (e.g. fare preview). */
export const useAdminAction = () => useMutation(adminMutations.action());

export const useAdminLogin = () => useMutation(adminMutations.login());
