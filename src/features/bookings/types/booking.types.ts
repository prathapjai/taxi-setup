export const TRIP_FILTERS = ["upcoming", "completed", "cancelled"] as const;
export type TripFilter = (typeof TRIP_FILTERS)[number];

/** What the browser sends to create a booking. The server decides the fare, the reference and the status. */
export type CreateBookingInput = {
  quoteId: string;
  vehicleCategoryId: string;
  passengerName?: string;
  passengerMobile?: string;
  passengerEmail?: string;
  specialNotes?: string;
};
