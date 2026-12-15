import { z } from "zod";
import { REQUIRE_API_CITIES } from "@/config/env";
import type { TripType } from "@/config/booking";

const isPast = (value: string) => new Date(value).getTime() < Date.now();

/**
 * The cab search form for one trip tab. Only that tab's fields are checked.
 * `served` = city names from the API; when REQUIRE_API_CITIES is on, other cities are refused.
 */
export function searchFormSchema(type: TripType, served: string[] = []) {
  const notServed = (v: string) =>
    REQUIRE_API_CITIES && served.length > 0 && !served.some((n) => n.toLowerCase() === v.trim().toLowerCase());

  return z
    .object({
      from: z.string(), // pickup city (also "City" on the Local tab)
      to: z.string(),
      pickupAt: z.string(), // datetime-local  "2026-10-20T18:35"
      returnAt: z.string(),
      date: z.string(), // date "2026-10-20"
      time: z.string(), // time "18:35"
      trip: z.enum(["drop", "pickup"]), // airport: drop TO the airport / pickup FROM it
      airport: z.string(),
      address: z.string(),
    })
    .superRefine((f, ctx) => {
      const fail = (path: keyof typeof f, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      const from = f.from.trim();
      const to = f.to.trim();

      if (type === "one-way" || type === "round-trip") {
        if (!from) fail("from", "Enter pickup city");
        else if (notServed(from)) fail("from", `We do not serve ${from} yet`);

        if (!to) fail("to", "Enter drop city");
        else if (from.toLowerCase() === to.toLowerCase()) fail("to", "Drop must differ from pickup");
        else if (notServed(to)) fail("to", `We do not serve ${to} yet`);

        if (!f.pickupAt) fail("pickupAt", "Choose pickup date & time");
        else if (isPast(f.pickupAt)) fail("pickupAt", "Pickup time is in the past");

        if (type === "round-trip") {
          if (!f.returnAt) fail("returnAt", "Choose return date & time");
          else if (f.pickupAt && f.returnAt <= f.pickupAt) fail("returnAt", "Return must be after pickup");
        }
        return;
      }

      if (type === "local") {
        if (!from) fail("from", "Enter your city");
        else if (notServed(from)) fail("from", `We do not serve ${from} yet`);
      } else {
        if (!f.airport) fail("airport", "Select an airport");
        if (!f.address.trim()) fail("address", f.trip === "drop" ? "Enter pickup address" : "Enter drop address");
      }

      if (!f.date) fail("date", "Choose a pick up date");
      if (!f.time) fail("time", "Choose a pick up time");
      else if (f.date && isPast(`${f.date}T${f.time}`)) fail("time", "Time is in the past");
    });
}

export type SearchFormValues = z.infer<ReturnType<typeof searchFormSchema>>;
