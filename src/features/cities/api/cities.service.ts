// BROWSER service: the only place that knows how to ask for cities.
import { api } from "@/shared/api/client";
import { API_ROUTES } from "@/shared/endpoints";
import type { City } from "../types/city.types";

export const getCities = (signal?: AbortSignal) => api.get<City[]>(API_ROUTES.cities.list, { scope: "none", signal });
