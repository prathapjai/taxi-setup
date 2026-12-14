"use client";

import { focusFirstInvalid } from "@/shared/utils/focus-first-invalid";
import { useCheckout } from "@/features/checkout/hooks/use-checkout";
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

export default function CheckoutForm({ query, quote, children }: CheckoutFormProps) {
  const c = useCheckout(query, quote);

  return (
    <form
      onSubmit={c.submit((e) =>
        // Jump to the first problem so it is never off-screen.
        focusFirstInvalid(e, { selector: "[data-invalid] input, [data-invalid] select, [data-invalid] textarea", scroll: true }),
      )}
      noValidate
      className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      <div className="min-w-0 space-y-5">
        <p className="rounded-lg bg-brand-dark px-5 py-3 text-sm font-semibold text-white">
          Review Your Booking
        </p>

        {children}

        <ContactCard
          control={c.control}
          needsDrop={c.needsDrop}
          showAlt={c.showAlt}
          showGst={c.showGst}
          onToggleAlt={c.toggleAlt}
          onToggleGst={c.toggleGst}
          maxPassengers={quote.car.seats}
          mobileVerify={
            <MobileOtp
              otp={c.otp}
              verified={c.verified}
              canSend={c.canSendOtp}
              label={c.mobileLabel}
              onVerified={c.onOtpVerified}
            />
          }
        />

        <AddonsCard selected={c.selectedAddons} includedKm={quote.includedKm} onToggle={c.toggleAddon} />
      </div>

      <PaymentSidebar
        className="lg:sticky lg:top-24"
        totals={c.totals}
        fare={quote.fare}
        discount={c.coupon?.discount ?? 0}
        payment={c.payment}
        onPaymentChange={c.setPayment}
        coupon={c.coupon}
        couponMessage={c.couponMessage}
        onApplyCoupon={c.applyCouponCode}
        onRemoveCoupon={c.removeCoupon}
      />
    </form>
  );
}
