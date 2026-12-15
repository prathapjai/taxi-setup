"use client";

import { useId } from "react";
import { ArrowLeftRight, ArrowRight, MapPin } from "lucide-react";
import { airports } from "@/config/booking";
import { useSearchForm } from "@/features/search/hooks/use-search-form";
import { DatePicker, Select, TextInput } from "@/components/form";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/icons";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

/** `defaults` pre-fills the cities, e.g. on a route page ("Bengaluru" → "Chennai"). */
export default function BookingForm({ defaults }: { defaults?: { from?: string; to?: string } } = {}) {
  const uid = useId();
  const citiesId = `${uid}-cities`;

  const f = useSearchForm(defaults);
  const { tabs, tab, control, activeTab, cityNames } = f;

  /** Arrow keys move between tabs (WAI-ARIA tabs pattern). */
  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const index = tabs.findIndex((t) => t.id === tab);
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else return;

    e.preventDefault();
    f.selectTab(tabs[next].id);
    document.getElementById(`${uid}-tab-${tabs[next].id}`)?.focus();
  };

  /* ---- reusable field blocks ---- */

  const pickupDateField = <DatePicker control={control} name="date" label="Pick up date" mode="date" disablePast />;
  const pickupTimeField = <DatePicker control={control} name="time" label="Pick up time" mode="time" />;

  const airportSelect = (label: string) => (
    <Select control={control} name="airport" label={label} placeholder="Select airport" placeholderDisabled options={airports} />
  );

  const addressInput = (label: string) => (
    <TextInput control={control} name="address" label={label} icon={MapPin} placeholder="Enter pickup location" autoComplete="off" />
  );

  return (
    <form
      onSubmit={f.submit}
      noValidate
      id="booking"
      className="mt-10 scroll-mt-24 overflow-hidden rounded-[22px] bg-card shadow-xl"
    >
      {/* Tab bar: the trip types from the API */}
      {tabs.length > 0 ? (
        <div role="tablist" aria-label="Trip type" className="booking-tabs" onKeyDown={onTabKeyDown}>
          {tabs.map(({ id, label, icon }) => (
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
              <Icon icon={icon} />
              {label}
            </button>
          ))}
        </div>
      ) : f.tabsLoading ? (
        <div className="booking-tabs" aria-busy="true" aria-label="Loading trip types">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="booking-tab">
              <span className="h-5 w-32 animate-pulse rounded bg-border" />
            </div>
          ))}
        </div>
      ) : (
        <div className="booking-tabs" role="alert">
          <p className="flex items-center gap-3 px-3 py-4 text-sm text-muted-foreground sm:px-4">
            We could not load the trip types.
            <button type="button" onClick={f.retryTabs} className="font-semibold text-brand-text hover:underline">
              Try again
            </button>
          </p>
        </div>
      )}

      <div className="p-5 sm:p-7">
        <div
          role={activeTab && "tabpanel"}
          id={`${uid}-panel`}
          aria-labelledby={activeTab && `${uid}-tab-${tab}`}
        >
          {/* min-h keeps the line's place while it loads */}
          <p className="min-h-5 text-sm text-muted-foreground">{activeTab?.description}</p>

          <datalist id={citiesId}>
            {cityNames.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>

          {/* ---------- One-way + Round-trip ---------- */}
          {(tab === "one-way" || tab === "round-trip") && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
                <TextInput control={control} name="from" label="Pickup city" icon={MapPin} list={citiesId} placeholder="Search city" autoComplete="off" />

                <button
                  type="button"
                  onClick={f.swap}
                  aria-label="Swap pickup and drop"
                  className="swap-btn right-3 top-[80px] -translate-y-1/2 sm:left-1/2 sm:right-auto sm:top-12 sm:-translate-x-1/2"
                >
                  <Icon icon={ArrowLeftRight} className="rotate-90 sm:rotate-0" />
                </button>

                <TextInput
                  control={control}
                  name="to"
                  label="Drop city"
                  icon={MapPin}
                  iconClassName="text-highlight"
                  list={citiesId}
                  placeholder="Search destination"
                  autoComplete="off"
                />
              </div>

              <DatePicker control={control} name="pickupAt" label="Pickup date & time" mode="datetime" disablePast />

              {tab === "round-trip" && (
                <DatePicker
                  control={control}
                  name="returnAt"
                  label="Return date & time"
                  mode="datetime"
                  iconClassName="text-info"
                  min={f.pickupAt || undefined}
                  disablePast
                />
              )}
            </div>
          )}

          {/* ---------- Airport transfer ---------- */}
          {tab === "airport" && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Select
                control={control}
                name="trip"
                label="Trip"
                options={[
                  { value: "drop", label: "Drop to Airport" },
                  { value: "pickup", label: "Pickup from Airport" },
                ]}
              />

              {f.trip === "drop" ? (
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
              <TextInput control={control} name="from" label="City" icon={MapPin} list={citiesId} placeholder="Search city" autoComplete="off" />

              {pickupDateField}
              {pickupTimeField}
            </div>
          )}
        </div>

        <Button type="submit" variant="accent" size="cta" className="mt-6">
          Search Cabs
          <Icon icon={ArrowRight} size="lg" />
        </Button>

        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Transparent platform-calculated fare · Free cancellation up to 6 hrs before pickup
        </p>
      </div>
    </form>
  );
}
