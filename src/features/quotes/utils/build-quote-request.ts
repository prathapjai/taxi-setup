// Turns the search-form URL (the 4 tabs) into the body for POST /api/v1/quotes.
// Pure function: no network, easy to test.
import { airportInfo } from "@/features/quotes/data/airports";
import type { City, ServiceType } from "@/features/cities/types/city.types";
import { findCity } from "@/features/cities/utils/find-city";

type Raw = Record<string, string | undefined>;

type Place = { address: string; latitude: number; longitude: number; cityId?: string };

export type QuoteBody = {
  serviceType: ServiceType;
  pickup: Place & { cityId: string };
  drop?: Place;
  pickupAt: string;
  returnAt?: string;
  hours?: number;
  passengers: number;
};

export type BuildResult = { ok: true; body: QuoteBody } | { ok: false; error: string };

const fail = (error: string): BuildResult => ({ ok: false, error });

/** "2026-12-24T07:00" or ("2026-12-24","07:00") -> "2026-12-24T07:00:00+05:30" (India time). */
const ist = (date: string, time: string) => `${date}T${time}:00+05:30`;
const splitLocal = (v?: string) => {
  const [d, t] = (v ?? "").split("T");
  return d && t ? { d, t } : null;
};

function cityPlace(c: City): (Place & { cityId: string }) | null {
  if (c.latitude == null || c.longitude == null) return null;
  return { address: c.name, latitude: c.latitude, longitude: c.longitude, cityId: c.id };
}

export function buildQuoteRequest(raw: Raw, cities: City[]): BuildResult {
  const type = raw.type;
  const passengers = Math.max(1, Number(raw.passengers) || 1);

  /* ---- Tab 1 and 2: outstation, tab 3 is below ---- */
  if (type === "one-way" || type === "round-trip") {
    const when = splitLocal(raw.pickup);
    if (!raw.from || !raw.to || !when) return fail("Pickup city, drop city and pickup time are needed.");

    const from = findCity(cities, raw.from);
    const to = findCity(cities, raw.to);
    if (!from) return fail(`We do not serve ${raw.from} yet.`);
    if (!to) return fail(`We do not serve ${raw.to} yet.`);

    const need: ServiceType = type === "one-way" ? "one_way" : "round_trip";
    if (!from.serviceTypes.includes(need))
      return fail(`${from.name} does not offer ${need === "one_way" ? "one-way" : "round-trip"} trips yet.`);

    const pickup = cityPlace(from);
    const drop = cityPlace(to);
    if (!pickup || !drop) return fail("City coordinates are missing in the API.");

    const body: QuoteBody = {
      serviceType: need,
      pickup,
      drop: { address: drop.address, latitude: drop.latitude, longitude: drop.longitude, cityId: drop.cityId },
      pickupAt: ist(when.d, when.t),
      passengers,
    };

    if (type === "round-trip") {
      const back = splitLocal(raw.return);
      if (!back) return fail("Return date and time are needed.");
      body.returnAt = ist(back.d, back.t);
    }
    return { ok: true, body };
  }

  /* ---- Tab 3: airport ---- */
  if (type === "airport") {
    const info = raw.airport ? airportInfo[raw.airport] : undefined;
    if (!info || !raw.date || !raw.time || !raw.address)
      return fail("Airport, address, date and time are needed.");

    const city = findCity(cities, info.city);
    if (!city) return fail(`We do not serve ${info.city} yet.`);
    if (!city.serviceTypes.includes("airport"))
      return fail(`${city.name} does not offer airport transfers yet.`);

    const cityPt = cityPlace(city);
    if (!cityPt) return fail("City coordinates are missing in the API.");

    const airport: Place = { address: info.label, latitude: info.latitude, longitude: info.longitude };
    // TEMPORARY: the address the customer typed has no coordinates (needs a places/geocoding service),
    // so the city centre is used for distance. Fares are approximate until that is added.
    const address: Place = { address: raw.address, latitude: cityPt.latitude, longitude: cityPt.longitude };

    const dropToAirport = raw.direction !== "pickup";
    return {
      ok: true,
      body: {
        serviceType: "airport",
        pickup: dropToAirport ? { ...address, cityId: city.id } : { ...airport, cityId: city.id },
        drop: dropToAirport ? airport : address,
        pickupAt: ist(raw.date, raw.time),
        passengers,
      },
    };
  }

  /* ---- Tab 4: local / hourly ---- */
  if (type === "local") {
    if (!raw.city || !raw.date || !raw.time) return fail("City, date and time are needed.");
    const city = findCity(cities, raw.city);
    if (!city) return fail(`We do not serve ${raw.city} yet.`);
    if (!city.serviceTypes.includes("local_rental"))
      return fail(`${city.name} does not offer local rentals yet.`);
    const pickup = cityPlace(city);
    if (!pickup) return fail("City coordinates are missing in the API.");

    return {
      ok: true,
      body: {
        serviceType: "local_rental",
        pickup,
        pickupAt: ist(raw.date, raw.time),
        hours: Math.max(1, Number(raw.hours) || 8), // the form has no hours picker yet: defaults to 8
        passengers,
      },
    };
  }

  return fail("Unknown trip type.");
}
