"use client";

import Link from "next/link";
import { Bell, CarFront, LifeBuoy, Plus, UserRound } from "lucide-react";
import { countByTab, getTripStatus, needsPayment, pickupMs, tabOf } from "@/lib/trips";
import { useProfile } from "@/lib/profile";
import { useNow, useMyBookings } from "@/lib/use-bookings";
import { siteConfig } from "@/config/site";
import TripCard from "./TripCard";

const quick = [
  { href: "/customer/trips", label: "My Trips", icon: CarFront },
  { href: "/customer/notifications", label: "Notifications", icon: Bell },
  { href: "/customer/profile", label: "Profile", icon: UserRound },
  { href: "/customer/support", label: "Support", icon: LifeBuoy },
];

export default function Overview() {
  const bookings = useMyBookings();
  const profile = useProfile();
  const now = useNow();
  if (now === 0) return <div className="panel h-40 animate-pulse" aria-busy="true" />;

  const rows = bookings.map((b) => ({ b, status: getTripStatus(b, now) }));
  const counts = countByTab(rows.map((r) => r.status));
  const next = rows.filter((r) => tabOf(r.status) === "upcoming").sort((x, y) => pickupMs(x.b) - pickupMs(y.b))[0];
  const unpaid = rows.filter((r) => needsPayment(r.status));

  const stats = [
    { label: "Upcoming", value: counts.upcoming },
    { label: "Completed", value: counts.completed },
    { label: "Cancelled", value: counts.cancelled },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {profile.name ? `Welcome back, ${profile.name.split(" ")[0]}` : "Welcome back"}
        </h1>
        <Link href={siteConfig.routes.booking} className="btn btn-solid btn-pill"><Plus size={16} aria-hidden="true" /> Book a cab</Link>
      </div>

      {unpaid.length > 0 && (
        <div role="status" className="panel flex flex-wrap items-center justify-between gap-3 bg-highlight/15 p-4 text-sm">
          <span>
            <strong>{unpaid.length}</strong> {unpaid.length === 1 ? "booking is" : "bookings are"} waiting for payment.
          </span>
          <Link href={unpaid.length === 1 ? `/payment/${unpaid[0].b.reference}` : "/customer/trips"} className="btn btn-solid btn-pill">
            {unpaid.length === 1 ? "Complete payment" : "View bookings"}
          </Link>
        </div>
      )}

      <dl className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="panel p-4 text-center">
            <dd className="text-2xl font-extrabold">{s.value}</dd>
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section aria-labelledby="next-trip">
        <h2 id="next-trip" className="mb-3 text-lg font-bold">Next trip</h2>
        {next ? (
          <ul><TripCard booking={next.b} status={next.status} /></ul>
        ) : (
          <p className="panel p-6 text-sm text-muted-foreground">No upcoming trips.</p>
        )}
      </section>

      <nav aria-label="Quick links" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quick.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="panel flex flex-col items-center gap-2 p-4 text-sm font-semibold transition-colors hover:border-brand">
            <span className="icon-tile icon-tile-soft"><Icon size={20} aria-hidden="true" /></span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
