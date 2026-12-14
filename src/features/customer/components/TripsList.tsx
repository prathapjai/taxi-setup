"use client";

import Link from "next/link";
import { useState } from "react";
import { cancelNow, countByTab, getTripStatus, pickupMs, tabOf, type TripTab } from "@/features/trips/utils/trips";
import { useNow, useMyBookings } from "@/features/trips/hooks/use-stored-bookings";
import { formatINR } from "@/shared/utils/format-currency";
import { siteConfig } from "@/config/site";
import CancelDialog from "./CancelDialog";
import TripCard from "./TripCard";
import LoadingState from "@/components/common/LoadingState";
import { Chip } from "@/components/common/Chip";

const tabs: { id: TripTab; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function TripsList() {
  const bookings = useMyBookings();
  const now = useNow(); // 0 until the browser is running
  const [tab, setTab] = useState<TripTab>("upcoming");
  const [confirming, setConfirming] = useState<string | null>(null); // reference being cancelled
  const [notice, setNotice] = useState("");

  if (now === 0) return <LoadingState height="h-40" />;

  const all = bookings.map((b) => ({ b, status: getTripStatus(b, now) }));
  const counts = countByTab(all.map((r) => r.status));
  const rows = all
    .filter((r) => tabOf(r.status) === tab)
    .sort((x, y) => (tab === "upcoming" ? pickupMs(x.b) - pickupMs(y.b) : pickupMs(y.b) - pickupMs(x.b)));

  const target = bookings.find((b) => b.reference === confirming) ?? null;

  const confirmCancel = (reference: string) => {
    const booking = bookings.find((b) => b.reference === reference);
    if (!booking) return setConfirming(null);

    const amount = cancelNow(booking); // refund is worked out at the moment of clicking

    setConfirming(null);
    setNotice(amount > 0 ? `${reference} cancelled. ${formatINR(amount)} will be refunded.` : `${reference} cancelled. No refund applies.`);
    setTab("cancelled");
  };

  return (
    <div>
      <div role="tablist" aria-label="Trip filter" className="booking-tabs rounded-xl border">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`trips-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="trips-panel"
            onClick={() => setTab(t.id)}
            className="booking-tab"
          >
            {t.label}
            <Chip tone="soft" className="px-2 py-0">{counts[t.id]}</Chip>
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className="panel mt-4 p-4 text-sm text-body">{notice}</p>
      )}

      <div id="trips-panel" role="tabpanel" aria-labelledby={`trips-tab-${tab}`}>
        {rows.length === 0 ? (
          <div className="panel mt-5 p-8 text-center text-sm text-muted-foreground">
            No {tab} trips yet.{" "}
            <Link href={siteConfig.routes.booking} className="font-semibold text-brand-text hover:underline">Book a cab</Link>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {rows.map(({ b, status }) => (
              <TripCard key={b.reference} booking={b} status={status} onCancel={() => setConfirming(b.reference)} />
            ))}
          </ul>
        )}
      </div>

      <CancelDialog booking={target} now={now} onClose={() => setConfirming(null)} onConfirm={(b) => confirmCancel(b.reference)} />
    </div>
  );
}
