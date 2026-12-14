// BROWSER service: the only place that knows how to call the booking endpoints.
// Returns the API's raw answers. Hooks shape them for screens (see bookings.queries.ts).
import { api } from "@/shared/api/client";
import { API_ROUTES } from "@/shared/endpoints";
import type { CreateBookingInput, TripFilter } from "../types/booking.types";

const E = API_ROUTES.bookings;

export const listBookings = (filter: TripFilter, signal?: AbortSignal) =>
  api.get<unknown>(E.list, { query: { filter }, signal });

export const getBooking = (reference: string, signal?: AbortSignal) => api.get<unknown>(E.one(reference), { signal });

/**
 * One unique `idempotencyKey` per booking attempt: if the customer double-clicks or retries,
 * the API returns the SAME booking instead of creating a second one.
 */
export const createBooking = (input: CreateBookingInput, idempotencyKey: string) =>
  api.post<unknown>(E.create, input, { headers: { "Idempotency-Key": idempotencyKey } });

export const cancelBooking = (reference: string, reason?: string) =>
  api.post<unknown>(E.cancel(reference), reason?.trim() ? { reason: reason.trim() } : {});
