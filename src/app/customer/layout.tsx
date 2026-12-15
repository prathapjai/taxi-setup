import type { Metadata } from "next";
import { Suspense } from "react";
import LoadingState from "@/components/common/LoadingState";
import CustomerShell from "@/features/customer/components/CustomerShell";

export const metadata: Metadata = {
  title: "My account | GoCabxi",
  robots: { index: false }, // private area: keep out of Google
};

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  // CustomerShell reads the page address, so it needs <Suspense>. Same box as its own "checking login" state.
  return (
    <Suspense fallback={<div className="site-container py-10"><LoadingState height="h-48" /></div>}>
      <CustomerShell>{children}</CustomerShell>
    </Suspense>
  );
}
