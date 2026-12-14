// Shapes returned by GET /api/v1/cities (seen in your Swagger test).
// The list of trip types lives in config/statuses.ts.
import type { ServiceType } from "@/config/statuses";
export type { ServiceType };

export type City = {
  id: string;
  name: string;
  state: string;
  countryCode: string;
  latitude: number | null;
  longitude: number | null;
  serviceTypes: ServiceType[];
};
