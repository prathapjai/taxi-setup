// One item of GET /api/v1/service-types (public).
import type { ServiceType } from "@/config/statuses";

export type ServiceTypeInfo = {
  key: ServiceType;
  name: string;
  description: string;
  /** How long before pickup a booking must be made. */
  minLeadMinutes: number;
};
