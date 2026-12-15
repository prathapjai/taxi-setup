// The home / route-page search form: its fields and the /search URL it builds (the checks are in
// schemas/search-form.schema.ts). Pure code, no React.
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
