"use client";

import { useState } from "react";
import type { TripFilter } from "../types/booking.types";
import { useBookings } from "./use-bookings";

/** My Trips (API): the selected Upcoming / Completed / Cancelled tab and its list. */
export function useTripList() {
  const [tab, setTab] = useState<TripFilter>("upcoming");
  const query = useBookings(tab);
  return { tab, setTab, query, trips: query.data ?? [] };
}
