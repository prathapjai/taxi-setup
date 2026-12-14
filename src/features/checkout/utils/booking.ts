import { GST_RATE, PART_PAY_PERCENT, addons, coupons, type Addon } from "@/config/addons";
import { DEFAULT_COUNTRY_CODE } from "@/config/auth";
import { PATTERNS } from "@/config/validation";

export type PaymentOption = "part" | "full";

export type ContactValues = {
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  altEmail: string;
  gst: string;
  pickup: string;
  drop: string;
  /** Number of passengers, as the <select> value ("1", "2", ...). */
  passengers: string;
  instructions: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;
// The checks for these values are in schemas/contact-details.schema.ts.

/* ---------------------------- pricing ---------------------------- */

export const addonCost = (addon: Addon, includedKm: number) =>
  Math.round(addon.unit === "perKm" ? addon.price * includedKm : addon.price);

export function computeTotals(opts: {
  fare: number;
  includedKm: number;
  selectedAddonIds: string[];
  discount: number;
}) {
  const addonLines = addons
    .filter((a) => opts.selectedAddonIds.includes(a.id))
    .map((a) => ({ id: a.id, label: a.label, amount: addonCost(a, opts.includedKm) }));

  const addonsTotal = addonLines.reduce((sum, line) => sum + line.amount, 0);
  const subtotal = Math.max(0, opts.fare + addonsTotal - opts.discount);
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  return { addonLines, addonsTotal, subtotal, gst, total, partPay: Math.round((total * PART_PAY_PERCENT) / 100) };
}

export type Totals = ReturnType<typeof computeTotals>;

/** What the customer pays right now for each payment option. */
export const payNow = (option: PaymentOption, t: Totals) =>
  option === "part" ? t.partPay : t.total;

export function applyCoupon(code: string, fare: number) {
  const coupon = coupons[code.trim().toUpperCase()];
  if (!coupon) return null;

  const raw = coupon.flat ?? Math.round((fare * (coupon.percent ?? 0)) / 100);
  const discount = Math.min(raw, coupon.maxOff ?? raw, fare);
  return { code: code.trim().toUpperCase(), discount, label: coupon.label };
}

/* ---------------------------- validation ---------------------------- */

/** Indian numbers: 10 digits starting 6-9. Others: 7 to 15 digits. */
export const isValidMobile = (countryCode: string, mobile: string) => {
  const digits = mobile.replace(/\s/g, "");
  return countryCode === DEFAULT_COUNTRY_CODE ? PATTERNS.mobileIndia.test(digits) : /^\d{7,15}$/.test(digits);
};
