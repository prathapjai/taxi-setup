// Reads one entry of `options` from POST /api/v1/quotes.
// The API docs do not describe these fields, so each value is looked up under several likely names.
// Anything not found shows as "-" on the card, and the raw option is available under "Raw data".
// Once you see the real field names, keep only the right ones in each list below.

import { get, num, pick, str } from "@/shared/utils/pick";
export { rupees } from "@/shared/utils/format-currency";

export type QuoteOption = {
  vehicleCategoryId: string | null;
  name: string;
  examples: string | null;
  seats: number | null;
  total: number | null; // what the customer pays
  fare: number | null; // before tax
  tax: number | null;
  includedKm: number | null;
  extraKmRate: number | null;
  raw: unknown;
};

export function normalizeOption(o: unknown, index: number): QuoteOption {
  return {
    vehicleCategoryId: str(pick(o, ["vehicleCategoryId", "vehicleCategory.id", "vehicle.id", "categoryId", "id"])),
    name:
      str(pick(o, ["vehicleCategory.name", "vehicleCategoryName", "vehicle.name", "categoryName", "name"])) ??
      `Option ${index + 1}`,
    examples: str(pick(o, ["vehicleCategory.examples", "examples", "vehicle.examples"])),
    seats: num(pick(o, ["vehicleCategory.seatingCapacity", "seatingCapacity", "seats", "vehicle.seatingCapacity"])),
    total: num(
      pick(o, ["total", "totalFare", "totalAmount", "fare.total", "breakdown.total", "price.total", "amount", "grandTotal"]),
    ),
    fare: num(pick(o, ["subtotal", "baseFare", "fare.subtotal", "fare.base", "breakdown.subtotal", "fare", "price.base"])),
    tax: num(pick(o, ["gst", "gstAmount", "tax", "taxes", "fare.gst", "breakdown.gst", "price.tax"])),
    includedKm: num(pick(o, ["includedKm", "kmIncluded", "fare.includedKm", "breakdown.includedKm"])),
    extraKmRate: num(pick(o, ["extraKmRate", "perKmRate", "fare.extraKmRate", "breakdown.extraKmRate"])),
    raw: o,
  };
}

/** The quote's id (POST /quotes answer). */
export const readQuoteId = (quote: unknown) => str(pick(quote, ["id", "quoteId"]));

export function readOptions(quote: unknown): QuoteOption[] {
  const list = get(quote, "options");
  return Array.isArray(list) ? list.map((o, i) => normalizeOption(o, i)) : [];
}
