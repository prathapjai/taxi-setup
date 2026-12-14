// The home / route-page search form: its fields, checks and the /search URL it builds. Pure code, no React.
import { REQUIRE_API_CITIES } from "@/config/env";
import type { TripType } from "@/config/booking";

export type FormState = {
  from: string; // pickup city (also "City" on the Local tab)
  to: string;
  pickupAt: string; // datetime-local  "2026-10-20T18:35"
  returnAt: string; // datetime-local
  date: string; // date            "2026-10-20"
  time: string; // time            "18:35"
  trip: "drop" | "pickup"; // airport: drop TO airport / pickup FROM airport
  airport: string;
  address: string;
};

export type FieldKey = keyof FormState;
export type Errors = Partial<Record<FieldKey, string>>;

export const initialState: FormState = {
  from: "",
  to: "",
  pickupAt: "",
  returnAt: "",
  date: "",
  time: "",
  trip: "drop",
  airport: "",
  address: "",
};

const isPast = (value: string) => new Date(value).getTime() < Date.now();


export function validate(type: TripType, f: FormState, served: string[] = []): Errors {
  const e: Errors = {};
  const notServed = (v: string) =>
    REQUIRE_API_CITIES &&
    served.length > 0 &&
    !served.some((n) => n.toLowerCase() === v.trim().toLowerCase());

  if (type === "one-way" || type === "round-trip") {
    if (!f.from.trim()) e.from = "Enter pickup city";
    if (!f.to.trim()) e.to = "Enter drop city";
    else if (f.from.trim().toLowerCase() === f.to.trim().toLowerCase())
      e.to = "Drop must differ from pickup";

    if (!e.from && notServed(f.from)) e.from = `We do not serve ${f.from.trim()} yet`;
    if (!e.to && notServed(f.to)) e.to = `We do not serve ${f.to.trim()} yet`;

    if (!f.pickupAt) e.pickupAt = "Choose pickup date & time";
    else if (isPast(f.pickupAt)) e.pickupAt = "Pickup time is in the past";

    if (type === "round-trip") {
      if (!f.returnAt) e.returnAt = "Choose return date & time";
      else if (f.pickupAt && f.returnAt <= f.pickupAt)
        e.returnAt = "Return must be after pickup";
    }
    return e;
  }

  if (type === "local") {
    if (!f.from.trim()) e.from = "Enter your city";
    else if (notServed(f.from)) e.from = `We do not serve ${f.from.trim()} yet`;
  } else {
    if (!f.airport) e.airport = "Select an airport";
    if (!f.address.trim())
      e.address = f.trip === "drop" ? "Enter pickup address" : "Enter drop address";
  }

  if (!f.date) e.date = "Choose a pick up date";
  if (!f.time) e.time = "Choose a pick up time";
  else if (f.date && isPast(`${f.date}T${f.time}`)) e.time = "Time is in the past";

  return e;
}

/** Only the fields that matter for the chosen tab go into the URL. */
export function toSearchParams(type: TripType, f: FormState) {
  const p = new URLSearchParams({ type });

  if (type === "one-way" || type === "round-trip") {
    p.set("from", f.from.trim());
    p.set("to", f.to.trim());
    p.set("pickup", f.pickupAt);
    if (type === "round-trip") p.set("return", f.returnAt);
  } else {
    if (type === "local") p.set("city", f.from.trim());
    else {
      p.set("direction", f.trip);
      p.set("airport", f.airport);
      p.set("address", f.address.trim());
    }
    p.set("date", f.date);
    p.set("time", f.time);
  }

  return p;
}
