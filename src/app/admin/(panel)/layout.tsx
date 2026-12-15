import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import RequireAuth from "@/features/auth/components/RequireAuth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// Only checks that an admin sign-in exists (the admin tokens in this browser). The real permission
// check is the API itself: every call is made with the admin's token, and a 401/403 sends the person back to login.
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth scope="admin" fallback={<div className="fixed inset-0 z-50 bg-background" aria-busy="true" />}>
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
