"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useCities } from "@/features/cities/hooks/use-cities";
import { useTrip } from "@/components/providers/TripProvider";
import { useServiceTypes } from "@/features/service-types";
import { SEARCH_PATH, popularCities, type TripType } from "@/config/booking";
import { buildTripTabs } from "../utils/trip-tabs";
import { initialState, toSearchParams } from "../utils/search-form";
import { searchFormSchema, type SearchFormValues } from "../schemas/search-form.schema";

/**
 * The cab search form (home page and route pages), with react-hook-form + zod: the selected trip tab,
 * the fields, the checks for that tab, and opening /search. `defaults` pre-fills the cities.
 */
export function useSearchForm(defaults?: { from?: string; to?: string }) {
  const router = useRouter();

  // City names come from the API. If it cannot be reached we fall back to the built-in list.
  const { cities: apiCities, status: citiesStatus } = useCities();
  const served = citiesStatus === "ready" ? apiCities.map((c) => c.name) : [];
  const cityNames = served.length > 0 ? served : popularCities;

  // The selected tab is shared with the header menu (see TripProvider).
  const { trip: selected, selectTrip } = useTrip();
  // The tabs come from the API. If it does not offer the selected type, its first tab is used.
  // Until they arrive there is no active tab, but the form still works for the selected type.
  const { serviceTypes, status, retry } = useServiceTypes();
  const tabs = buildTripTabs(serviceTypes);
  const activeTab = tabs.find((t) => t.id === selected) ?? tabs[0];
  const tab = activeTab?.id ?? selected;

  // The schema is built for the current tab on every render, so only that tab's fields are checked.
  const form = useForm<SearchFormValues>({
    defaultValues: { ...initialState, ...defaults },
    resolver: zodResolver(searchFormSchema(tab, served)),
  });

  // Errors belong to the tab they were found on: switching tab (from the form OR the header menu) clears them.
  useEffect(() => {
    form.clearErrors();
  }, [tab, form]);

  const [trip, pickupAt] = useWatch({ control: form.control, name: ["trip", "pickupAt"] });

  const swap = () => {
    const { from, to } = form.getValues();
    form.setValue("from", to);
    form.setValue("to", from);
  };

  const submit = form.handleSubmit((values) => router.push(`${SEARCH_PATH}?${toSearchParams(tab, values).toString()}`));

  return {
    tabs,
    tabsLoading: status === "loading",
    retryTabs: retry,
    tab,
    selectTab: (id: TripType) => selectTrip(id),
    activeTab,
    control: form.control,
    /** Airport tab: "drop" (to the airport) or "pickup" (from it). */
    trip,
    /** The chosen pickup, so the return box cannot go earlier. */
    pickupAt,
    swap,
    cityNames,
    submit,
  };
}
