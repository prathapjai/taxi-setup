"use client";

import { useRef, useState } from "react";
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
import AddonsCard from "./AddonsCard";
import ContactCard from "./ContactCard";
import MobileOtp from "./MobileOtp";
import PaymentSidebar from "./PaymentSidebar";

type CheckoutFormProps = {
  query: SearchQuery;
  quote: Quote;
  /** Server-rendered cards that sit above the form (trip summary, inclusions). */
  children: React.ReactNode;
};

export default function CheckoutForm({
  query,
  quote,
  children,
}: CheckoutFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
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

  const [coupon, setCoupon] = useState<{
    code: string;
    discount: number;
    label: string;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);


  const totals = computeTotals({
    fare: quote.fare,
    includedKm: quote.includedKm,
    selectedAddonIds: selectedAddons,
    discount: coupon?.discount ?? 0,
  });

  const onContactChange = (key: keyof ContactValues, value: string) => {
    setEdits((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleAddon = (id: string) =>
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const handleApplyCoupon = (code: string) => {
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

  const handleRemoveCoupon = () => {
    setCoupon(null);
    setCouponMessage(null);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const found = validateContact(contact, {
      needsDrop,
      showAlt,
      showGst,
      maxPassengers: quote.car.seats,
      mobileVerified: verified,
    });
    setErrors(found);

    if (Object.keys(found).length > 0) {
      // Jump to the first problem so it is never off-screen.
      requestAnimationFrame(() => {
        const bad = formRef.current?.querySelector<HTMLElement>(
          "[data-invalid] input, [data-invalid] select, [data-invalid] textarea",
        );
        bad?.scrollIntoView({ block: "center", behavior: "smooth" });
        bad?.focus({ preventScroll: true });
      });
      return;
    }

    const reference = newReference();
    const paidNow = payNow(payment, totals);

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
      dueNow: paidNow,
      paymentStatus: "pending",
    });

    // Remember the customer so the dashboard Profile page is pre-filled.
    saveProfile({
      name: contact.name.trim(),
      mobile: identity,
      email: contact.email.trim(),
    });

    // Next: the payment screen (spec Part 3: create booking, then pay, then confirm).
    router.push(`/payment/${reference}`);
  };

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      <div className="min-w-0 space-y-5">
        <p className="rounded-lg bg-brand-dark px-5 py-3 text-sm font-semibold text-white">
          Review Your Booking
        </p>

        {children}

        <ContactCard
          values={contact}
          errors={errors}
          onChange={onContactChange}
          needsDrop={needsDrop}
          showAlt={showAlt}
          showGst={showGst}
          onToggleAlt={() => setShowAlt((v) => !v)}
          onToggleGst={() => setShowGst((v) => !v)}
          maxPassengers={quote.car.seats}
          mobileVerify={
            <MobileOtp
              otp={otp}
              verified={verified}
              canSend={isValidMobile(contact.countryCode, contact.mobile)}
              label={`${contact.countryCode} ${contact.mobile}`}
              onVerified={() => completeLogin(identity)}
            />
          }
        />

        <AddonsCard
          selected={selectedAddons}
          includedKm={quote.includedKm}
          onToggle={toggleAddon}
        />
      </div>

      <PaymentSidebar
        className="lg:sticky lg:top-24"
        totals={totals}
        fare={quote.fare}
        discount={coupon?.discount ?? 0}
        payment={payment}
        onPaymentChange={setPayment}
        coupon={coupon}
        couponMessage={couponMessage}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
      />
    </form>
  );
}
