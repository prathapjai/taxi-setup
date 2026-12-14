// features/admin/specs.ts: the forms of the admin panel, written from your API's request shapes
// (CreateCityDto, CreateVehicleCategoryDto, CreatePricingRuleDto ...). If the API changes a
// field, change it here once and every create/edit form follows.
import type { FieldSpec } from "@/features/admin/schemas/form";

const opts = (...values: string[]) => values.map((v) => ({ value: v, label: v.replace(/_/g, " ") }));

export const SERVICE_TYPES = ["one_way", "round_trip", "airport", "local_rental"];
export const BOOKING_STATUSES = [
  "pending_payment",
  "payment_confirmed",
  "confirmed",
  "vendor_offered",
  "vendor_accepted",
  "driver_assigned",
  "driver_reached",
  "trip_started",
  "trip_completed",
  "invoice_generated",
  "settled",
  "cancelled",
];
export const PAYMENT_STATUSES = ["initiated", "paid", "failed", "refunded", "partially_refunded"];

export const cityFields: FieldSpec[] = [
  { name: "name", label: "City name", type: "text", required: true },
  { name: "state", label: "State", type: "text", required: true },
  { name: "countryCode", label: "Country code", type: "text", defaultValue: "IN" },
  { name: "latitude", label: "Latitude", type: "number", hint: "e.g. 13.0827" },
  { name: "longitude", label: "Longitude", type: "number", hint: "e.g. 80.2707" },
  { name: "serviceTypes", label: "Trip types offered here", type: "multi", options: opts(...SERVICE_TYPES), hint: "Replaces the list on save." },
  { name: "isActive", label: "Active", type: "bool", defaultValue: true },
];

export const vehicleFields: FieldSpec[] = [
  { name: "name", label: "Name", type: "text", required: true, hint: "e.g. Sedan" },
  { name: "examples", label: "Example cars", type: "text", hint: "e.g. Swift Dzire, Toyota Etios" },
  { name: "seatingCapacity", label: "Seats", type: "number", required: true },
  { name: "luggageCapacity", label: "Luggage (bags)", type: "number" },
  { name: "fuelTypes", label: "Fuel types", type: "multi", options: opts("petrol", "diesel", "cng", "electric", "hybrid") },
  { name: "hasAc", label: "Air conditioned", type: "bool", defaultValue: true },
  { name: "imageUrl", label: "Image address", type: "text" },
  { name: "sortOrder", label: "Sort order", type: "number", defaultValue: "0" },
  { name: "isActive", label: "Active", type: "bool", defaultValue: true },
];

export const serviceTypeFields: FieldSpec[] = [
  { name: "name", label: "Name", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "minLeadMinutes", label: "Minimum minutes between booking and pickup", type: "number" },
  { name: "sortOrder", label: "Sort order", type: "number" },
  { name: "isActive", label: "Active", type: "bool", defaultValue: true },
];

export const settingsFields: FieldSpec[] = [
  { name: "gstRatePercent", label: "GST on fares (%)", type: "number", hint: "e.g. 5 or 18. A pricing rule can override it." },
  { name: "nightStart", label: "Night charge from (IST)", type: "time", hint: "HH:MM, e.g. 22:00" },
  { name: "nightEnd", label: "Night charge until (IST)", type: "time", hint: "HH:MM, e.g. 06:00" },
];

const policy = opts("included", "excluded", "actual");

export const pricingFields: FieldSpec[] = [
  { name: "name", label: "Rule name", type: "text", required: true, group: "Where it applies", hint: "e.g. Chennai sedan one way" },
  { name: "serviceType", label: "Trip type", type: "select", required: true, options: opts(...SERVICE_TYPES) },
  { name: "vehicleCategoryId", label: "Vehicle", type: "ref", required: true, refPath: "admin/vehicle-categories" },
  { name: "cityId", label: "Pickup city", type: "ref", refPath: "admin/cities", hint: "Leave empty for all cities." },
  { name: "destinationCityId", label: "Drop city", type: "ref", refPath: "admin/cities", hint: "Only for a fixed route. Needs a pickup city." },

  { name: "method", label: "Method", type: "select", required: true, options: opts("per_km", "fixed", "package"), group: "Fare" },
  { name: "baseFare", label: "Base fare (Rs)", type: "number" },
  { name: "perKmRate", label: "Rate per km (Rs)", type: "number" },
  { name: "includedKm", label: "Km covered by the base fare", type: "number" },
  { name: "extraKmRate", label: "Rate per km beyond included km (Rs)", type: "number" },
  { name: "minKmPerDay", label: "Round trips: minimum km billed per day", type: "number" },
  { name: "minimumFare", label: "Minimum fare (Rs)", type: "number" },
  { name: "gstRatePercent", label: "GST % for this rule", type: "number", hint: "Empty = platform setting." },

  { name: "packageHours", label: "Local rental: package hours", type: "number", group: "Local rental" },
  { name: "extraHourRate", label: "Rate per extra hour (Rs)", type: "number" },

  { name: "driverAllowanceMode", label: "Driver allowance", type: "select", options: opts("included", "charged", "excluded"), group: "Charges" },
  { name: "driverAllowance", label: "Driver allowance per day (Rs)", type: "number", hint: "When charged." },
  { name: "nightCharge", label: "Night charge (Rs)", type: "number" },
  { name: "nightStart", label: "Night from (IST)", type: "time", hint: "Empty = platform setting." },
  { name: "nightEnd", label: "Night until (IST)", type: "time" },
  { name: "waitingFreeMinutes", label: "Free waiting minutes", type: "number" },
  { name: "waitingPerMinute", label: "Waiting charge per minute (Rs)", type: "number" },

  { name: "tollPolicy", label: "Toll", type: "select", options: policy, group: "Toll, parking, permit" },
  { name: "toll", label: "Toll amount (Rs)", type: "number", hint: "Added when included." },
  { name: "parkingPolicy", label: "Parking", type: "select", options: policy },
  { name: "parking", label: "Parking amount (Rs)", type: "number" },
  { name: "permitPolicy", label: "Permit", type: "select", options: policy },
  { name: "permit", label: "Permit amount (Rs)", type: "number" },

  { name: "effectiveFrom", label: "Effective from", type: "datetime", group: "Validity", hint: "Empty = now." },
  { name: "effectiveUntil", label: "Effective until", type: "datetime", hint: "Empty = no end." },
  { name: "isActive", label: "Active", type: "bool", defaultValue: true },
];

export const previewFields: FieldSpec[] = [
  { name: "serviceType", label: "Trip type", type: "select", required: true, options: opts(...SERVICE_TYPES) },
  { name: "vehicleCategoryId", label: "Vehicle", type: "ref", required: true, refPath: "admin/vehicle-categories" },
  { name: "cityId", label: "Pickup city", type: "ref", refPath: "admin/cities" },
  { name: "destinationCityId", label: "Drop city", type: "ref", refPath: "admin/cities" },
  { name: "distanceKm", label: "Distance (km)", type: "number", required: true },
  { name: "pickupAt", label: "Pickup", type: "datetime", required: true },
  { name: "days", label: "Days", type: "number" },
  { name: "hours", label: "Hours (local rental)", type: "number" },
  { name: "discount", label: "Discount (Rs)", type: "number" },
];

export const statusFields: FieldSpec[] = [
  { name: "status", label: "New status", type: "select", required: true, options: opts(...BOOKING_STATUSES) },
  { name: "reason", label: "Reason", type: "text", hint: "Required by the API when cancelling or moving a booking backwards." },
];
