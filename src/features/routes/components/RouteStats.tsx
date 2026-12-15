import { Clock3, IndianRupee, MapPin } from "lucide-react";
import { trustFeatures } from "@/features/marketing/components/home/trustFeaturesData";
import { formatINR } from "@/shared/utils/format-currency";
import type { RoutePage } from "@/features/routes/utils/routes";
import { Icon, IconTile } from "@/components/icons";

export default function RouteStats({ page }: { page: RoutePage }) {
  const { facts: r } = page;

  const stats = [
    { label: "Distance", value: `${r.distanceKm} km`, icon: MapPin },
    { label: "Travel time", value: r.duration, icon: Clock3 },
  ];

  return (
    <section className="relative z-10 -mt-16">
      <div className="site-container">
        <dl className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: ItemIcon }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-lg">
              <IconTile icon={ItemIcon} tone="brand" size="lg" iconSize="2xl" className="rounded-xl" />
              <div>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="text-3xl font-extrabold tracking-tight">{value}</dd>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-4 rounded-2xl bg-highlight p-5 text-on-brand shadow-lg">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-on-brand text-highlight">
              <Icon icon={IndianRupee} size="2xl" />
            </span>
            <div>
              <dt className="text-sm">Starting from</dt>
              <dd className="text-3xl font-extrabold tracking-tight">{formatINR(page.startingFrom)}</dd>
            </div>
          </div>
        </dl>

        <ul className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {trustFeatures.map(({ title, description, icon: ItemIcon }) => (
            <li key={title} className="flex items-start gap-3">
              <IconTile icon={ItemIcon} size="sm" />
              <div>
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
