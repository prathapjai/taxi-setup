"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { bookingMutations, bookingQueries } from "../api/bookings.queries";
import type { TripFilter } from "../types/booking.types";

export const useBookings = (filter: TripFilter) => useQuery(bookingQueries.list(filter));
export const useBooking = (reference: string) => useQuery(bookingQueries.detail(reference));
export const useCreateBooking = () => useMutation(bookingMutations.create());
export const useCancelBooking = (reference: string) => useMutation(bookingMutations.cancel(reference));
