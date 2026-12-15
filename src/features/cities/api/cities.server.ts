// SERVER service: used by server components (e.g. /search). Never import this from a "use client" file.
import { GOCABXI_API } from "@/shared/endpoints";
import { backend } from "@/shared/api/server/server-client";
import type { City } from "../types/city.types";

/** Public call, no login. Returns an empty list if the API cannot be reached. */
export async function fetchCities(): Promise<City[]> {
  try {
    const res = await backend(GOCABXI_API.cities, {}, { auth: false });
    if (!res.ok) return [];
    const data: unknown = await res.json().catch(() => null);
    return Array.isArray(data) ? (data as City[]) : [];
  } catch {
    return [];
  }
}
