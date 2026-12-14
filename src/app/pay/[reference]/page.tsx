import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import PayLive from "@/features/payments/components/PaymentPanel";
import { hasSession } from "@/lib/auth/session";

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
  if (!(await hasSession())) redirect(`/login?next=${encodeURIComponent(`/pay/${encodeURIComponent(ref)}`)}`);
  return <PayLive reference={ref} />;
}
