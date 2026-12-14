import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { hasSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// Only checks that an admin sign-in exists. The real permission check is the API itself:
// every call is made with the admin's token, and a 401/403 sends the person back to login.
// The cookie check runs inside <Suspense> because this project uses cacheComponents.
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-50 bg-background" aria-busy="true" />}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: ReactNode }) {
  if (!(await hasSession("admin"))) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
