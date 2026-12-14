// BROWSER service: every booking call the customer screens make.
import { apiClient } from "@/lib/api/client";
import { BOOKINGS_ENDPOINTS as E } from "../bookings.endpoints";
import type { CreateBookingInput, TripFilter } from "../types/booking.types";

export const listBookings = (filter: TripFilter, signal?: AbortSignal) => apiClient(E.list, { query: { filter }, signal });

export const getBooking = (reference: string, signal?: AbortSignal) => apiClient(E.one(reference), { signal });

/**
 * One unique `idempotencyKey` per booking attempt: if the customer double-clicks or retries,
 * the API returns the SAME booking instead of creating a second one.
 */
export const createBooking = (input: CreateBookingInput, idempotencyKey: string) =>
  apiClient(E.create, { method: "POST", body: input, headers: { "Idempotency-Key": idempotencyKey } });

export const cancelBooking = (reference: string, reason?: string) =>
  apiClient(E.cancel(reference), { method: "POST", body: reason?.trim() ? { reason: reason.trim() } : {} });
