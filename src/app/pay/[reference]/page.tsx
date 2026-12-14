import type { Metadata } from "next";
import { Suspense } from "react";
import PayLive from "@/features/payments/components/PaymentPanel";
import RequireAuth from "@/features/auth/components/RequireAuth";

export const metadata: Metadata = { title: "Payment | GoCabxi", robots: { index: false } };

type Props = { params: Promise<{ reference: string }> };

export default function PayPage({ params }: Props) {
  return (
    <div className="bg-muted">
      <div className="mx-auto w-full max-w-[560px] px-4 py-10 sm:py-16">
        <Suspense fallback={<div className="panel h-64 animate-pulse" aria-busy="true" />}>
          <Guard params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Guard({ params }: Props) {
  const { reference } = await params;
  const ref = decodeURIComponent(reference);
  return (
    <RequireAuth next={`/pay/${encodeURIComponent(ref)}`} fallback={<div className="panel h-64 animate-pulse" aria-busy="true" />}>
      <PayLive reference={ref} />
    </RequireAuth>
  );
}
