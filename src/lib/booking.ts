import { GST_RATE, PART_PAY_PERCENT, addons, coupons, type Addon } from "@/config/addons";
import { MOBILE_PATTERN } from "@/lib/otp";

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

export const INSTRUCTIONS_MAX = 300;

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Indian numbers: 10 digits starting 6-9. Others: 7 to 15 digits. */
export const isValidMobile = (countryCode: string, mobile: string) => {
  const digits = mobile.replace(/\s/g, "");
  return countryCode === "+91" ? MOBILE_PATTERN.test(digits) : /^\d{7,15}$/.test(digits);
};

export function validateContact(
  v: ContactValues,
  opts: {
    needsDrop: boolean;
    showAlt: boolean;
    showGst: boolean;
    /** The chosen car's seats: passengers can't exceed it. */
    maxPassengers: number;
    /** Spec: the mobile number must be OTP-verified before booking. */
    mobileVerified: boolean;
  },
): ContactErrors {
  const e: ContactErrors = {};
  const mobile = v.mobile.replace(/\s/g, "");

  if (v.name.trim().length < 2) e.name = "Enter your full name";

  if (!mobile) e.mobile = "Enter your mobile number";
  else if (!isValidMobile(v.countryCode, mobile)) e.mobile = "Enter a valid mobile number";
  else if (!opts.mobileVerified) e.mobile = "Verify your mobile number with the OTP to continue";

  if (!v.email.trim()) e.email = "Enter your email";
  else if (!EMAIL.test(v.email.trim())) e.email = "Enter a valid email";

  if (opts.showAlt && v.altEmail.trim() && !EMAIL.test(v.altEmail.trim()))
    e.altEmail = "Enter a valid email";

  if (opts.showGst && v.gst.trim() && !GSTIN.test(v.gst.trim().toUpperCase()))
    e.gst = "Enter a valid 15-character GSTIN";

  if (!v.pickup.trim()) e.pickup = "Enter pickup location";
  if (opts.needsDrop && !v.drop.trim()) e.drop = "Enter drop location";

  const passengers = Number(v.passengers);
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > opts.maxPassengers)
    e.passengers = `Choose 1 to ${opts.maxPassengers} passengers`;

  if (v.instructions.length > INSTRUCTIONS_MAX) e.instructions = `Keep instructions under ${INSTRUCTIONS_MAX} characters`;

  return e;
}