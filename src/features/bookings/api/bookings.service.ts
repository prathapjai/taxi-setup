// BROWSER service: the only place that knows how to call the booking endpoints. Calls the GoCabxi API directly
// with the customer's token.
// Returns the API's raw answers. Hooks shape them for screens (see bookings.queries.ts).
import { gocabxi } from "@/shared/api/gocabxi-client";
import { GOCABXI_API } from "@/shared/endpoints";
import type { CreateBookingInput, TripFilter } from "../types/booking.types";

const E = GOCABXI_API.bookings;

export const listBookings = (filter: TripFilter, signal?: AbortSignal) =>
  gocabxi.get<unknown>(E.list, { query: { filter }, signal });

export const getBooking = (reference: string, signal?: AbortSignal) =>
  gocabxi.get<unknown>(E.one(reference), { signal });

/**
 * One unique `idempotencyKey` per booking attempt: if the customer double-clicks or retries,
 * the API returns the SAME booking instead of creating a second one.
 */
export const createBooking = (input: CreateBookingInput, idempotencyKey: string) =>
  gocabxi.post<unknown>(E.create, input, { headers: { "Idempotency-Key": idempotencyKey } });

export const cancelBooking = (reference: string, reason?: string) =>
  gocabxi.post<unknown>(E.cancel(reference), reason?.trim() ? { reason: reason.trim() } : {});
