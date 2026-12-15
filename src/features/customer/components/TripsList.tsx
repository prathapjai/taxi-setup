"use client";

import Link from "next/link";
import type { TripTab } from "@/features/trips/utils/trips";
import { useMyTrips } from "../hooks/use-my-trips";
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
  const { ready, now, tab, setTab, counts, rows, notice, cancelTarget, askCancel, closeCancel, confirmCancel } = useMyTrips();

  if (!ready) return <LoadingState height="h-40" />;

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
              <TripCard key={b.reference} booking={b} status={status} onCancel={() => askCancel(b.reference)} />
            ))}
          </ul>
        )}
      </div>

      <CancelDialog booking={cancelTarget} now={now} onClose={closeCancel} onConfirm={(b) => confirmCancel(b.reference)} />
    </div>
  );
}
