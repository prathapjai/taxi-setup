// Every booking query and mutation, defined once.
// Hooks use these; a server component can use the same options to prefetch (queryClient.prefetchQuery).
import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { readBooking, readList } from "../utils/read-booking";
import type { CreateBookingInput, TripFilter } from "../types/booking.types";
import { cancelBooking, createBooking, getBooking, listBookings } from "./bookings.service";

export const bookingQueries = {
  /** The customer's trips for one tab, already read into LiveBooking objects. */
  list: (filter: TripFilter) =>
    queryOptions({
      queryKey: queryKeys.bookings.list(filter),
      queryFn: ({ signal }) => listBookings(filter, signal),
      select: (data) => readList(data).map(readBooking),
    }),

  /** One booking, read into a LiveBooking (the API's answer stays in `.raw`). */
  detail: (reference: string) =>
    queryOptions({
      queryKey: queryKeys.bookings.detail(reference),
      queryFn: ({ signal }) => getBooking(reference, signal),
      select: readBooking,
    }),
};

export const bookingMutations = {
  create: () =>
    mutationOptions({
      mutationFn: ({ input, idempotencyKey }: { input: CreateBookingInput; idempotencyKey: string }) =>
        createBooking(input, idempotencyKey),
      meta: { invalidates: [queryKeys.bookings.lists()] },
    }),

  cancel: (reference: string) =>
    mutationOptions({
      mutationFn: (reason?: string) => cancelBooking(reference, reason),
      meta: { invalidates: [queryKeys.bookings.all] },
    }),
};
