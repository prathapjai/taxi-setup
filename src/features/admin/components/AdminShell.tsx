"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { adminLogout } from "../services/admin.service";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/pricing", label: "Pricing rules" },
  { href: "/admin/preview", label: "Fare preview" },
  { href: "/admin/cities", label: "Cities" },
  { href: "/admin/vehicles", label: "Vehicles" },
  { href: "/admin/service-types", label: "Trip types" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/roles", label: "Roles" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  async function logout() {
    await adminLogout();
    window.location.assign("/admin/login");
  }

  // Covers the public site header/footer so the panel looks like its own app.
  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-background md:flex-row">
      <aside className="shrink-0 border-b md:w-56 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="font-semibold">GoCabxi Admin</span>
          <button className="link-muted text-sm md:hidden" onClick={logout}>
            Log out
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible">
          {NAV.map((n) => {
            const on = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm ${on ? "bg-muted font-semibold" : "text-muted-foreground"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-4 py-3 md:block">
          <button className="link-muted text-sm" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
    </div>
  );
}
