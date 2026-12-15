import { UserRound } from "lucide-react";
import type { StoredBooking } from "@/features/trips/utils/bookings";
import { Icon } from "@/components/icons";

/**
 * Vendor-led rule: with no `driver` this always says "Not assigned".
 * Only pass a driver the backend supplied once a vendor accepted. Never invent one.
 */
export default function DriverCard({ driver }: { driver?: StoredBooking["driver"] }) {
  return (
    <section className="panel p-6" aria-labelledby="driver-heading">
      <h2 id="driver-heading" className="text-lg font-bold">
        Driver &amp; vehicle
      </h2>
      <div className="mt-4 flex items-center gap-4">
        <span className="avatar size-12" aria-hidden="true">
          <Icon icon={UserRound} size={22} />
        </span>
        {driver ? (
          <div className="text-sm">
            <p className="font-semibold">{driver.name}</p>
            <p className="text-muted-foreground">
              {driver.vehicleModel} · <span className="font-mono">{driver.vehicleNumber}</span>
            </p>
            <a href={`tel:${driver.phone}`} className="link-body">
              {driver.phone}
            </a>
          </div>
        ) : (
          <div className="text-sm">
            <p className="font-semibold">Not assigned</p>
            <p className="text-muted-foreground">
              We’ll show your driver and vehicle once a service provider accepts your booking.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
