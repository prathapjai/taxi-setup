// features/bookings/utils/read-booking.ts: reads a booking / quote / payment answer from the real API.
import { isObj, num, pick, str, get } from "@/shared/utils/pick";
import { humanize } from "@/shared/utils/format-text";
export { rupees } from "@/shared/utils/format-currency";
export { formatWhen } from "@/shared/utils/format-date";

export type LiveBooking = {
  reference: string | null;
  status: string | null;
  serviceType: string | null;
  pickupAt: string | null;
  from: string | null;
  to: string | null;
  vehicle: string | null;
  total: number | null;
  raw: unknown;
};

export function readBooking(o: unknown): LiveBooking {
  return {
    reference: str(pick(o, ["reference", "bookingReference", "code"])),
    status: str(pick(o, ["status", "bookingStatus"])),
    serviceType: str(pick(o, ["serviceType", "service.type", "tripType"])),
    pickupAt: str(pick(o, ["pickupAt", "pickup.at", "pickupTime", "startAt"])),
    from: str(pick(o, ["pickup.address", "pickupAddress", "pickupLocation", "from", "pickup.name"])),
    to: str(pick(o, ["drop.address", "dropAddress", "dropLocation", "to", "drop.name"])),
    vehicle: str(pick(o, ["vehicleCategory.name", "vehicleCategoryName", "vehicle.name", "vehicle"])),
    total: num(pick(o, ["totalAmount", "total", "fare.total", "amount", "pricing.total", "price.total"])),
    raw: o,
  };
}

/** A list answer may be an array or an object holding the array. */
export function readList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (isObj(data)) for (const k of ["items", "data", "results", "bookings"]) if (Array.isArray(data[k])) return data[k] as unknown[];
  return [];
}

export const hasValue = (o: unknown, path: string) => get(o, path) !== undefined;

const LABELS: Record<string, string> = {
  pending_payment: "Payment pending",
  payment_confirmed: "Payment received",
  confirmed: "Confirmed",
  vendor_offered: "Finding your service provider...",
  vendor_accepted: "Service provider accepted",
  driver_assigned: "Driver assigned",
  driver_reached: "Driver has arrived",
  trip_started: "Trip in progress",
  trip_completed: "Trip completed",
  invoice_generated: "Trip completed",
  settled: "Trip completed",
  cancelled: "Cancelled",
};
export const statusText = (s: string | null) => (s ? (LABELS[s] ?? humanize(s)) : "-");
export const canPay = (s: string | null) => s === "pending_payment";
export const canCancel = (s: string | null) =>
  s !== null && !["trip_started", "trip_completed", "invoice_generated", "settled", "cancelled"].includes(s);
