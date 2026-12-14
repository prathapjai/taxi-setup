"use client";

import { toLocalISO } from "@/shared/utils/format-date";
import { useId } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";
import Field from "@/components/common/Field";
import { airports, tripTabs } from "@/config/booking";
import { useSearchForm } from "@/features/search/hooks/use-search-form";
import type { FieldKey } from "@/features/search/utils/search-form";
import { Button } from "@/components/common/Button";

/** Callback refs set the earliest selectable value once the input is in the browser. */
const minDate = (el: HTMLInputElement | null) => {
  if (el) el.min = toLocalISO(new Date(), false);
};
const minDateTime = (min?: string) => (el: HTMLInputElement | null) => {
  if (el) el.min = min || toLocalISO(new Date(), true);
};


/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

/** `defaults` pre-fills the cities, e.g. on a route page ("Bengaluru" → "Chennai"). */
export default function BookingForm({ defaults }: { defaults?: { from?: string; to?: string } } = {}) {
  const uid = useId();
  const citiesId = `${uid}-cities`;

  const f = useSearchForm(defaults);
  const { tab, form, errors, activeTab, cityNames } = f;

  const set =
    (key: FieldKey) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      f.change(key, e.target.value);

  /** Arrow keys move between tabs (WAI-ARIA tabs pattern). */
  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const index = tripTabs.findIndex((t) => t.id === tab);
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tripTabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tripTabs.length) % tripTabs.length;
    else return;

    e.preventDefault();
    f.selectTab(tripTabs[next].id);
    document.getElementById(`${uid}-tab-${tripTabs[next].id}`)?.focus();
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    f.submit();
  };

  /* ---- reusable field blocks ---- */

  const pickupDateField = (
    <Field label="Pick up date" icon={CalendarDays} error={errors.date}>
      <input type="date" ref={minDate} value={form.date} onChange={set("date")} />
    </Field>
  );

  const pickupTimeField = (
    <Field label="Pick up time" icon={Clock3} error={errors.time}>
      <input type="time" value={form.time} onChange={set("time")} />
    </Field>
  );

  const airportSelect = (label: string) => (
    <Field label={label} select error={errors.airport}>
      <select value={form.airport} onChange={set("airport")}>
        <option value="" disabled>
          Select airport
        </option>
        {airports.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );

  const addressInput = (label: string) => (
    <Field label={label} icon={MapPin} error={errors.address}>
      <input
        type="text"
        placeholder="Enter pickup location"
        autoComplete="off"
        value={form.address}
        onChange={set("address")}
      />
    </Field>
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      id="booking"
      className="mt-10 scroll-mt-24 overflow-hidden rounded-[22px] bg-card shadow-xl"
    >
      {/* Tab bar */}
      <div
        role="tablist"
        aria-label="Trip type"
        className="booking-tabs"
        onKeyDown={onTabKeyDown}
      >
        {tripTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`${uid}-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`${uid}-panel`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => f.selectTab(id)}
            className="booking-tab"
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-7">
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${tab}`}
        >
          <p className="text-sm text-muted-foreground">{activeTab.description}</p>

          <datalist id={citiesId}>
            {cityNames.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>

          {/* ---------- One-way + Round-trip ---------- */}
          {(tab === "one-way" || tab === "round-trip") && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
                <Field label="Pickup city" icon={MapPin} error={errors.from}>
                  <input
                    type="text"
                    list={citiesId}
                    placeholder="Search city"
                    autoComplete="off"
                    value={form.from}
                    onChange={set("from")}
                  />
                </Field>

                <button
                  type="button"
                  onClick={f.swap}
                  aria-label="Swap pickup and drop"
                  className="swap-btn right-3 top-[80px] -translate-y-1/2 sm:left-1/2 sm:right-auto sm:top-12 sm:-translate-x-1/2"
                >
                  <ArrowLeftRight size={16} className="rotate-90 sm:rotate-0" aria-hidden="true" />
                </button>

                <Field
                  label="Drop city"
                  icon={MapPin}
                  iconClassName="text-highlight"
                  error={errors.to}
                >
                  <input
                    type="text"
                    list={citiesId}
                    placeholder="Search destination"
                    autoComplete="off"
                    value={form.to}
                    onChange={set("to")}
                  />
                </Field>
              </div>

              <Field label="Pickup date & time" icon={CalendarDays} error={errors.pickupAt}>
                <input
                  type="datetime-local"
                  ref={minDateTime()}
                  value={form.pickupAt}
                  onChange={set("pickupAt")}
                />
              </Field>

              {tab === "round-trip" && (
                <Field
                  label="Return date & time"
                  icon={CalendarDays}
                  iconClassName="text-info"
                  error={errors.returnAt}
                >
                  <input
                    type="datetime-local"
                    ref={minDateTime(form.pickupAt)}
                    value={form.returnAt}
                    onChange={set("returnAt")}
                  />
                </Field>
              )}
            </div>
          )}

          {/* ---------- Airport transfer ---------- */}
          {tab === "airport" && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Field label="Trip" select>
                <select value={form.trip} onChange={set("trip")}>
                  <option value="drop">Drop to Airport</option>
                  <option value="pickup">Pickup from Airport</option>
                </select>
              </Field>

              {form.trip === "drop" ? (
                <>
                  {addressInput("Pickup address")}
                  {airportSelect("Drop airport")}
                </>
              ) : (
                <>
                  {airportSelect("Pickup airport")}
                  {addressInput("Drop address")}
                </>
              )}

              {pickupDateField}
              {pickupTimeField}
            </div>
          )}

          {/* ---------- Local / hourly ---------- */}
          {tab === "local" && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="City" icon={MapPin} error={errors.from}>
                <input
                  type="text"
                  list={citiesId}
                  placeholder="Search city"
                  autoComplete="off"
                  value={form.from}
                  onChange={set("from")}
                />
              </Field>

              {pickupDateField}
              {pickupTimeField}
            </div>
          )}
        </div>

        <Button type="submit" variant="accent" size="cta" className="mt-6">
          Search Cabs
          <ArrowRight size={18} aria-hidden="true" />
        </Button>

        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Transparent platform-calculated fare · Free cancellation up to 6 hrs before pickup
        </p>
      </div>
    </form>
  );
}
