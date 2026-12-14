// BROWSER service: the only place that knows how to ask for cities.
import { api } from "@/lib/api/client";
import { API_ROUTES } from "@/config/endpoints";
import type { City } from "../types/city.types";

export const getCities = (signal?: AbortSignal) => api.get<City[]>(API_ROUTES.cities.list, { scope: "none", signal });
