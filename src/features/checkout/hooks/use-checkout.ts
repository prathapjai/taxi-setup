"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  applyCoupon,
  computeTotals,
  isValidMobile,
  payNow,
  validateContact,
  type ContactErrors,
  type ContactValues,
  type PaymentOption,
} from "@/features/checkout/utils/booking";
import { newReference, saveBooking } from "@/features/trips/utils/bookings";
import { completeLogin, customerId, splitCustomerId, useSession } from "@/shared/auth";
import { saveProfile, useProfile } from "@/shared/auth/profile";
import { useOtp } from "@/features/checkout/hooks/use-otp";
import { DEFAULT_COUNTRY_CODE } from "@/config/auth";
import { defaultPaymentOption } from "@/config/env";
import type { Quote, SearchQuery } from "@/features/search/utils/search";

type Coupon = { code: string; discount: number; label: string };
type CouponMessage = { ok: boolean; text: string };

/**
 * Everything the /booking checkout form does: contact details (pre-filled for a logged-in customer),
 * mobile OTP, add-ons, coupon, payment option, totals, validation and saving the booking.
 */
export function useCheckout(query: SearchQuery, quote: Quote) {
  const router = useRouter();
  const needsDrop = query.type !== "local";

  const session = useSession();
  const profile = useProfile();

  // Only what the customer typed is stored. Everything else is derived, so a logged-in customer's
  // number (and name/email, when it is their own profile) appears as soon as the session is known.
  const [edits, setEdits] = useState<Partial<ContactValues>>({});
  const known = session
    ? {
        ...splitCustomerId(session.mobile),
        ...(profile.mobile === session.mobile ? { name: profile.name, email: profile.email } : {}),
      }
    : {};
  const contact: ContactValues = {
    name: "",
    countryCode: DEFAULT_COUNTRY_CODE,
    mobile: "",
    email: "",
    altEmail: "",
    gst: "",
    pickup: query.pickupLocation,
    drop: query.dropLocation,
    passengers: "1",
    instructions: "",
    ...known,
    ...edits,
  };

  // Spec: the mobile number must be OTP-verified before the booking is created.
  const identity = customerId(contact.countryCode, contact.mobile);
  const otp = useOtp(identity);
  const verified = otp.verified || session?.mobile === identity;
  const [errors, setErrors] = useState<ContactErrors>({});
  const [showAlt, setShowAlt] = useState(false);
  const [showGst, setShowGst] = useState(false);

  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentOption>(defaultPaymentOption);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<CouponMessage | null>(null);

  const totals = computeTotals({
    fare: quote.fare,
    includedKm: quote.includedKm,
    selectedAddonIds: selectedAddons,
    discount: coupon?.discount ?? 0,
  });

  const changeContact = (key: keyof ContactValues, value: string) => {
    setEdits((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleAddon = (id: string) =>
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const applyCouponCode = (code: string) => {
    if (!code.trim()) {
      setCouponMessage({ ok: false, text: "Enter a coupon code" });
      return;
    }
    const result = applyCoupon(code, quote.fare);
    if (!result) {
      setCouponMessage({ ok: false, text: "This coupon isn't valid" });
      return;
    }
    setCoupon(result);
    setCouponMessage({ ok: true, text: `You saved ₹${result.discount}` });
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponMessage(null);
  };

  /** Validates, saves the booking and opens the payment screen. Returns false when a field needs fixing. */
  const submit = (): boolean => {
    const found = validateContact(contact, {
      needsDrop,
      showAlt,
      showGst,
      maxPassengers: quote.car.seats,
      mobileVerified: verified,
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return false;

    const reference = newReference();

    // Save it in this browser so "Track ride" can find it (demo storage).
    saveBooking({
      reference,
      createdAt: Date.now(),
      routeTitle: query.routeTitle,
      tripLabel: query.tripLabel,
      carName: quote.car.name,
      pickupAt: `${query.pickupDate}T${query.pickupTime}`,
      pickupLocation: contact.pickup,
      dropLocation: contact.drop,
      mobile: identity,
      passengers: Number(contact.passengers),
      instructions: contact.instructions.trim() || undefined,
      total: totals.total,
      paidNow: 0, // nothing is paid until the payment screen succeeds
      dueNow: payNow(payment, totals),
      paymentStatus: "pending",
    });

    // Remember the customer so the dashboard Profile page is pre-filled.
    saveProfile({ name: contact.name.trim(), mobile: identity, email: contact.email.trim() });

    // Next: the payment screen (spec Part 3: create booking, then pay, then confirm).
    router.push(`/payment/${reference}`);
    return true;
  };

  return {
    needsDrop,
    contact,
    errors,
    changeContact,
    showAlt,
    showGst,
    toggleAlt: () => setShowAlt((v) => !v),
    toggleGst: () => setShowGst((v) => !v),
    otp,
    verified,
    canSendOtp: isValidMobile(contact.countryCode, contact.mobile),
    mobileLabel: `${contact.countryCode} ${contact.mobile}`,
    onOtpVerified: () => completeLogin(identity),
    selectedAddons,
    toggleAddon,
    payment,
    setPayment,
    coupon,
    couponMessage,
    applyCouponCode,
    removeCoupon,
    totals,
    submit,
  };
}
