"use client";
import Link from "next/link";
import { countBy } from "@/features/admin/utils/rows";
import { useAdminQuery } from "@/features/admin";

export default function Page() {
  const bookings = useAdminQuery("admin/bookings");
  const rules = useAdminQuery("admin/pricing-rules");
  const cities = useAdminQuery("admin/cities");
  const vehicles = useAdminQuery("admin/vehicle-categories");

  const byStatus = countBy(bookings.rows, "status");
  const ready = !rules.loading && !rules.error;

  const tiles = [
    { label: "Bookings", value: bookings, href: "/admin/bookings" },
    { label: "Pricing rules", value: rules, href: "/admin/pricing" },
    { label: "Cities", value: cities, href: "/admin/cities" },
    { label: "Vehicles", value: vehicles, href: "/admin/vehicles" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      {ready && rules.rows.length === 0 && (
        <div className="panel border-destructive p-4 text-sm">
          <strong>No pricing rules yet.</strong> Customers will see no fares until you add one.{" "}
          <Link className="link-body" href="/admin/pricing">Add a pricing rule</Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="panel p-4">
            <div className="text-sm text-muted-foreground">{t.label}</div>
            <div className="text-2xl font-semibold">{t.value.loading ? "..." : t.value.error ? "!" : t.value.rows.length}</div>
          </Link>
        ))}
      </div>

      {Object.keys(byStatus).length > 0 && (
        <div className="panel p-4">
          <h2 className="mb-2 font-semibold">Bookings by status</h2>
          <ul className="text-sm">
            {Object.entries(byStatus).map(([s, n]) => (
              <li key={s} className="flex justify-between border-b py-1 last:border-0"><span>{s}</span><span>{n}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
