import type { Metadata } from "next";
import PaymentScreen from "@/features/payments/components/PaymentScreen";

type PageProps = { params: Promise<{ reference: string }> };

export const metadata: Metadata = {
  title: "Payment | GoCabxi",
  robots: { index: false },
};

export default async function PaymentPage({ params }: PageProps) {
  const { reference } = await params;
  return (
    <div className="bg-muted">
      <div className="mx-auto w-full max-w-[560px] px-4 py-10 sm:py-16">
        <PaymentScreen reference={decodeURIComponent(reference)} />
      </div>
    </div>
  );
}
