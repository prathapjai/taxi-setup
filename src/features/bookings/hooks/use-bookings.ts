"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelBooking, createBooking, getBooking, listBookings } from "../services/booking.service";
import type { CreateBookingInput, TripFilter } from "../types/booking.types";

/** One place for the cache keys, so a change can refresh exactly the right lists. */
export const bookingKeys = {
  all: ["bookings"] as const,
  list: (filter: TripFilter) => ["bookings", "list", filter] as const,
  one: (reference: string) => ["bookings", "one", reference] as const,
};

export const useBookings = (filter: TripFilter) =>
  useQuery({ queryKey: bookingKeys.list(filter), queryFn: ({ signal }) => listBookings(filter, signal) });

export const useBooking = (reference: string) =>
  useQuery({ queryKey: bookingKeys.one(reference), queryFn: ({ signal }) => getBooking(reference, signal) });

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ input, idempotencyKey }: { input: CreateBookingInput; idempotencyKey: string }) => createBooking(input, idempotencyKey),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useCancelBooking(reference: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason?: string) => cancelBooking(reference, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}
