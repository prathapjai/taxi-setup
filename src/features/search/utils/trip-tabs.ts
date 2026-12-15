import { tripTypeSetup, type TripType } from "@/config/booking";
import type { IconComponent } from "@/components/icons";
import type { ServiceTypeInfo } from "@/features/service-types";

export type TripTab = { id: TripType; label: string; description: string; icon: IconComponent };

/**
 * The API's trip types as booking form tabs, in the API's order. A type the form has no fields for yet
 * (not in tripTypeSetup) is left out.
 */
export function buildTripTabs(serviceTypes: ServiceTypeInfo[]): TripTab[] {
  return serviceTypes.flatMap((s) =>
    Object.hasOwn(tripTypeSetup, s.key) ? [{ ...tripTypeSetup[s.key], label: s.name, description: s.description }] : [],
  );
}
