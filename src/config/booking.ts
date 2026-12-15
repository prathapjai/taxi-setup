import { ArrowRight, Clock3, Plane, Repeat, type LucideIcon } from "lucide-react";
import type { ServiceType } from "./statuses";

/** Static data + types for the hero booking form. */

export const SEARCH_PATH = "/search";

/** The trip types as written in our own addresses (/search?type=one-way). */
export const TRIP_TYPES = ["one-way", "round-trip", "airport", "local"] as const;
export type TripType = (typeof TRIP_TYPES)[number];

/**
 * What the booking form needs for each trip type of the API (GET /service-types): our id, which picks the
 * fields to show, and an icon. Which tabs exist, their order, names and descriptions all come from the API.
 */
export const tripTypeSetup: Record<ServiceType, { id: TripType; icon: LucideIcon }> = {
  one_way: { id: "one-way", icon: ArrowRight },
  round_trip: { id: "round-trip", icon: Repeat },
  airport: { id: "airport", icon: Plane },
  local_rental: { id: "local", icon: Clock3 },
};

export const popularCities = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Puducherry",
  "Bengaluru",
  "Mysuru",
  "Kochi",
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Delhi",
  "Agra",
];

export const airports = [
  "Chennai International Airport (MAA)",
  "Coimbatore International Airport (CJB)",
  "Madurai Airport (IXM)",
  "Bengaluru Airport (BLR)",
  "Hyderabad Airport (HYD)",
  "Mumbai Airport (BOM)",
  "Delhi Airport (DEL)",
];
