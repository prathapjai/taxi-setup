// The list of filters lives in config/statuses.ts; re-exported so feature code imports from one place.
export { TRIP_FILTERS, type TripFilter } from "@/config/statuses";

/** What the browser sends to create a booking. The server decides the fare, the reference and the status. */
export type CreateBookingInput = {
  quoteId: string;
  vehicleCategoryId: string;
  passengerName?: string;
  passengerMobile?: string;
  passengerEmail?: string;
  specialNotes?: string;
};
