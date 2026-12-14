import type { Metadata } from "next";
import PageHeading from "@/components/customer/PageHeading";
import TripsList from "@/components/customer/TripsList";

export const metadata: Metadata = { title: "My Trips | GoCabxi" };

export default function MyTripsPage() {
  return (
    <>
      <PageHeading title="My Trips" description="Your bookings, status, invoices and cancellations." />
      <TripsList />
    </>
  );
}
