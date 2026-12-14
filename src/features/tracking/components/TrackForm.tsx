"use client";

import { PATTERNS } from "@/config/validation";
import { useId, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  DEMO_REFERENCE,
  findBooking,
  normalizeReference,
  type StoredBooking,
} from "@/features/trips/utils/bookings";
import Detail from "@/components/common/Detail";
import { getTrackingState } from "@/features/tracking/utils/tracking";
import { formatPickup } from "@/features/trips/utils/trips";
import { useNow, useStoredBookings } from "@/features/trips/hooks/use-stored-bookings";
import DriverCard from "./DriverCard";
import StatusTimeline from "./StatusTimeline";
import { formatINR } from "@/shared/utils/format-currency";
import { Button, ButtonLink } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export default function TrackForm() {
  const uid = useId();
  const initial = useSearchParams().get("ref") ?? ""; // /track-ride?ref=GCX123456

  const [value, setValue] = useState(initial);
  const [queried, setQueried] = useState(normalizeReference(initial)); // the reference being shown
  const [error, setError] = useState("");

  const bookings = useStoredBookings();
  const now = useNow(); // 0 until the page is running in the browser

  const booking =
    queried && now > 0 ? findBooking(bookings, queried, now) : undefined;
  const notFound = queried !== "" && now > 0 && !booking;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = normalizeReference(value);

    if (!ref) return setError("Enter your booking reference.");
    if (!PATTERNS.trackReference.test(ref))
      return setError(
        `That doesn't look like a booking reference. It looks like ${DEMO_REFERENCE}.`,
      );

    setError("");
    setQueried(ref);
  };

  return (
    <div>
      <section className="panel p-6 text-center sm:p-8">
        <div className="icon-tile icon-tile-soft mx-auto size-14 rounded-2xl">
          <MapPin size={26} aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
          Track your booking
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your GoCabxi booking reference to see live status.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mt-6 flex gap-3 text-left"
        >
          <label htmlFor={`${uid}-ref`} className="sr-only">
            Booking reference
          </label>
          <div className="field-control min-w-0 flex-1" data-invalid={error ? "" : undefined}>
            <input
              id={`${uid}-ref`}
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              placeholder={`e.g. ${DEMO_REFERENCE}`}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${uid}-err` : undefined}
              className="font-mono uppercase placeholder:normal-case"
            />
          </div>
          <Button
            type="submit"
            aria-label="Track booking"
            size="none" className="size-12 shrink-0 rounded-xl"
          >
            <Search size={18} aria-hidden="true" />
          </Button>
        </form>

        {error && (
          <FormError id={`${uid}-err`} className="text-left">
            {error}
          </FormError>
        )}

        <div className="mt-6 flex items-center justify-center gap-8 text-sm font-semibold">
          <Link
            href={siteConfig.routes.booking}
            className="link-body inline-flex items-center gap-2"
          >
            Book a new cab
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href={siteConfig.routes.myTrips} className="link-body">
            My Trips
          </Link>
        </div>
      </section>

      {notFound && (
        <p
          role="status"
          className="panel mt-5 p-5 text-sm text-muted-foreground"
        >
          We couldn’t find{" "}
          <strong className="font-mono text-foreground">{queried}</strong> on
          this device. Bookings made in this demo are saved in the browser you
          booked from. You can also try the sample reference{" "}
          <button
            type="button"
            onClick={() => {
              setValue(DEMO_REFERENCE);
              setQueried(DEMO_REFERENCE);
            }}
            className="font-mono font-semibold text-brand-text hover:underline focus-ring"
          >
            {DEMO_REFERENCE}
          </button>
          .
        </p>
      )}

      {booking && <TrackResult booking={booking} now={now} />}
    </div>
  );
}

function TrackResult({
  booking,
  now,
}: {
  booking: StoredBooking;
  now: number;
}) {
  const { current, headline, cancelled, unpaid, expired } = getTrackingState(booking, now);
  // Vendor-led rule: driver details only once the backend supplies them.
  const driver = current >= 3 ? booking.driver : undefined;

  const pickupText = formatPickup(booking.pickupAt);

  return (
    <div className="mt-5 space-y-5" aria-live="polite">
      <section className="panel p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-text">
          {headline}
        </p>
        <h2 className="mt-2 text-xl font-extrabold tracking-tight">
          {booking.routeTitle}{" "}
          <span className="text-base font-normal text-muted-foreground">
            ({booking.tripLabel})
          </span>
        </h2>

        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Detail label="Reference" value={booking.reference} mono />
          <Detail label="Car" value={`${booking.carName} (or similar)`} />
          <Detail label="Pickup" value={pickupText} />
          <Detail label="Pickup location" value={booking.pickupLocation} />
          {booking.dropLocation && (
            <Detail label="Drop location" value={booking.dropLocation} />
          )}
          <Detail label="Trip total" value={formatINR(booking.total)} />
        </dl>
      </section>

      {unpaid && (
        <p role="status" className="panel flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
          <span>Complete your payment to confirm this booking.</span>
          <ButtonLink href={`/payment/${booking.reference}`}>
            Pay now
          </ButtonLink>
        </p>
      )}

      {cancelled || expired ? (
        <p role="status" className="panel p-5 text-sm text-muted-foreground">
          {cancelled ? (
            <>
              This booking was cancelled. Refund:{" "}
              <strong className="text-foreground">{formatINR(booking.refund ?? 0)}</strong>
            </>
          ) : (
            "This booking expired because the payment was not completed before the pickup time. No money was taken."
          )}
        </p>
      ) : (
        <StatusTimeline current={current} />
      )}

      {!cancelled && !expired && <DriverCard driver={driver} />}
    </div>
  );
}
