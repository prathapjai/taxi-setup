import type { Metadata } from "next";
import Invoice from "@/features/customer/components/Invoice";

type PageProps = { params: Promise<{ reference: string }> };

export const metadata: Metadata = { title: "Invoice | GoCabxi" };

export default async function InvoicePage({ params }: PageProps) {
  const { reference } = await params;
  return <Invoice reference={decodeURIComponent(reference)} />;
}
