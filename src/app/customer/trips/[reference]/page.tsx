import type { Metadata } from "next";
import TripDetails from "@/features/customer/components/TripDetails";

type PageProps = { params: Promise<{ reference: string }> };

export const metadata: Metadata = { title: "Trip details | GoCabxi" };

export default async function TripDetailsPage({ params }: PageProps) {
  const { reference } = await params; // params is a Promise in Next 15/16
  return <TripDetails reference={decodeURIComponent(reference)} />;
}
