"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCities } from "@/features/cities/hooks/use-cities";
import { useTrip } from "@/components/providers/TripProvider";
import { SEARCH_PATH, popularCities, tripTabs, type TripType } from "@/config/booking";
import { initialState, toSearchParams, validate, type Errors, type FieldKey, type FormState } from "../utils/search-form";

/**
 * The cab search form (home page and route pages): the selected trip tab, the fields, their checks
 * and opening /search. `defaults` pre-fills the cities, e.g. "Bengaluru" -> "Chennai".
 */
export function useSearchForm(defaults?: { from?: string; to?: string }) {
  const router = useRouter();
  // City names come from the API. If it cannot be reached we fall back to the built-in list.
  const { cities: apiCities, status: citiesStatus } = useCities();
  const cityNames =
    citiesStatus === "ready" && apiCities.length > 0
      ? apiCities.map((c) => c.name)
      : popularCities;

  // The selected tab is shared with the header menu (see TripProvider).
  const { trip: tab, selectTrip } = useTrip();
  const [form, setForm] = useState<FormState>({ ...initialState, ...defaults });

  // Errors remember which tab they belong to, so switching tab (from the form
  // OR from the header menu) never shows another tab's messages.
  const [errorState, setErrorState] = useState<{ tab: TripType; items: Errors }>({
    tab: "one-way",
    items: {},
  });
  const errors: Errors = errorState.tab === tab ? errorState.items : {};

  const activeTab = tripTabs.find((t) => t.id === tab) ?? tripTabs[0];

  const change = (key: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrorState((prev) => ({ ...prev, items: { ...prev.items, [key]: undefined } }));
  };

  const swap = () =>
    setForm((prev) => ({ ...prev, from: prev.to, to: prev.from }));

  const selectTab = (id: TripType) => selectTrip(id);

  /** Checks the fields for the current tab, then opens /search. */
  const submit = () => {
    const found = validate(
      tab,
      form,
      citiesStatus === "ready" ? apiCities.map((c) => c.name) : [],
    );
    setErrorState({ tab, items: found });
    if (Object.keys(found).length > 0) return;

    router.push(`${SEARCH_PATH}?${toSearchParams(tab, form).toString()}`);
  };

  return { tab, selectTab, activeTab, form, errors, change, swap, cityNames, submit };
}
