// BROWSER service: the only place that knows how to ask for cities.
import { apiClient } from "@/lib/api/client";
import { CITIES_ENDPOINTS } from "../cities.endpoints";
import type { City } from "../types/city.types";

export const getCities = (signal?: AbortSignal) => apiClient<City[]>(CITIES_ENDPOINTS.list, { scope: "none", signal });
