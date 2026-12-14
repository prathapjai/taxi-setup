import type { City } from "../types/city.types";

/** "chennai", " Chennai " and "CHENNAI" all find the same city. */
export function findCity(cities: City[], name: string): City | undefined {
  const key = name.trim().toLowerCase();
  return cities.find((c) => c.name.trim().toLowerCase() === key);
}
