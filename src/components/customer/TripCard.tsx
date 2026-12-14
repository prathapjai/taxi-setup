import Link from "next/link";
import { ArrowRight, Calendar, FileText, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { StoredBooking } from "@/lib/bookings";
import { formatINR } from "@/lib/utils/format-currency";
import { formatPickup, isOpen, needsPayment, statusChip, statusLabel, type TripStatus } from "@/lib/trips";

type Props = { booking: StoredBooking; status: TripStatus; onCancel?: () => void };

export default function TripCard({ booking: b, status, onCancel }: Props) {
  const unpaid = needsPayment(status);

  return (
    <li className="panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/customer/trips/${b.reference}`} className="font-mono text-sm font-semibold hover:underline">
          {b.reference}
        </Link>
        <span className={`chip ${statusChip[status]}`}>{statusLabel[status]}</span>
      </div>

      <h3 className="mt-3 text-lg font-bold">
        {b.routeTitle} <span className="text-sm font-normal text-muted-foreground">({b.tripLabel})</span>
      </h3>

      <dl className="mt-3 grid gap-2 text-sm text-body sm:grid-cols-2">
        <div className="flex items-center gap-2"><Calendar size={15} className="text-subtle" aria-hidden="true" /><dt className="sr-only">Pickup</dt><dd>{formatPickup(b.pickupAt)}</dd></div>
        <div className="flex items-center gap-2"><MapPin size={15} className="text-subtle" aria-hidden="true" /><dt className="sr-only">From</dt><dd>{b.pickupLocation}</dd></div>
        <div><dt className="inline text-muted-foreground">Car: </dt><dd className="inline">{b.carName}</dd></div>
        <div><dt className="inline text-muted-foreground">Paid: </dt><dd className="inline">{formatINR(b.paidNow)} of {formatINR(b.total)}</dd></div>
      </dl>

      {/* Vendor-led rule: no driver or vehicle until a vendor accepts. */}
      {status === "finding" && (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Driver &amp; vehicle: <strong className="text-foreground">Not assigned</strong>. We’ll show the details as soon as a service provider accepts.
        </p>
      )}
      {unpaid && (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Complete the payment of <strong className="text-foreground">{formatINR(b.dueNow ?? b.total)}</strong> to confirm this booking.
        </p>
      )}
      {status === "payment_expired" && (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Payment was not completed before the pickup time, so this booking expired. No money was taken.
        </p>
      )}
      {status === "cancelled" && (
        <p className="mt-3 text-sm text-muted-foreground">Refund: <strong className="text-foreground">{formatINR(b.refund ?? 0)}</strong></p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {unpaid && (
          <Link href={`/payment/${b.reference}`} className="btn btn-solid btn-pill">
            {status === "payment_failed" ? "Retry payment" : "Complete payment"}
          </Link>
        )}
        <Link href={`/customer/trips/${b.reference}`} className="btn btn-outline btn-pill">Details</Link>
        {status === "payment_expired" ? (
          <Link href={siteConfig.routes.booking} className="btn btn-solid btn-pill">Book again</Link>
        ) : (
          <Link href={`${siteConfig.routes.trackRide}?ref=${b.reference}`} className={`btn btn-pill ${unpaid ? "btn-outline" : "btn-solid"}`}>
            Track <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
        {status !== "payment_expired" && (
          <Link href={`/customer/invoice/${b.reference}`} className="btn btn-outline btn-pill">
            <FileText size={15} aria-hidden="true" /> Invoice
          </Link>
        )}
        {onCancel && isOpen(status) && (
          <button type="button" onClick={onCancel} className="btn btn-danger btn-pill">
            Cancel
          </button>
        )}
      </div>
    </li>
  );
}
