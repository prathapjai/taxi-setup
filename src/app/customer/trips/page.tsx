import type { Metadata } from "next";
import PageHeading from "@/features/customer/components/PageHeading";
import TripsList from "@/features/customer/components/TripsList";

export const metadata: Metadata = { title: "My Trips | GoCabxi" };

export default function MyTripsPage() {
  return (
    <>
      <PageHeading title="My Trips" description="Your bookings, status, invoices and cancellations." />
      <TripsList />
    </>
  );
}
