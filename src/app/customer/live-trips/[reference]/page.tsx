import LiveTripDetail from "@/features/bookings/components/TripDetail";

type Props = { params: Promise<{ reference: string }> };

export default async function Page({ params }: Props) {
  const { reference } = await params;
  return <LiveTripDetail reference={decodeURIComponent(reference)} />;
}
