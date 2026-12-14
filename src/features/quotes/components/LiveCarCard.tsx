import Image from "next/image";
import { Route, UserRound } from "lucide-react";
import { cars } from "@/config/cars";
import type { QuoteOption } from "@/features/quotes/utils/read-options";
import { rupees } from "@/features/quotes/utils/read-options";
import { ButtonLink } from "@/components/common/Button";
import { Icon } from "@/components/icons";

type Props = {
  option: QuoteOption;
  /** Link for the "Select Car" button (the live /book page). */
  href: string | null;
};

/** Same look as CarCard, but every number comes from the real API quote. */
export default function LiveCarCard({ option: o, href }: Props) {
  // The API has no photo yet, so pick the local picture that matches the seat count.
  const photo = (cars.find((c) => c.seats === o.seats) ?? cars[1]).image;
  const price = o.total ?? o.fare;
  const showRaw = process.env.NODE_ENV !== "production";

  return (
    <article className="panel grid gap-5 p-4 sm:grid-cols-[200px_1fr] sm:p-5 lg:grid-cols-[220px_1fr_240px]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted sm:aspect-auto sm:min-h-[130px]">
        <Image src={photo} alt={`${o.name} or similar`} fill sizes="(min-width: 1024px) 220px, (min-width: 640px) 200px, 100vw" className="object-cover" />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="text-lg font-bold sm:text-xl">{o.name}</h2>
          <span className="text-xs italic text-muted-foreground">or similar</span>
        </div>
        {o.examples && <p className="mt-1 text-sm text-muted-foreground">{o.examples}</p>}
        {o.seats && <p className="mt-1 text-xs italic text-muted-foreground">{o.seats} seater AC Cab</p>}

        <ul className="mt-4 space-y-2.5 text-sm">
          <li className="flex items-center gap-3">
            <Icon icon={UserRound} size="lg" className="shrink-0 text-brand-text" />
            Driver details are shared once a service provider accepts
          </li>
          {(o.includedKm !== null || o.extraKmRate !== null) && (
            <li className="flex items-center gap-3">
              <Icon icon={Route} size="lg" className="shrink-0 text-brand-text" />
              <span>
                {o.includedKm !== null && <><strong>{o.includedKm} kms</strong> included</>}
                {o.includedKm !== null && o.extraKmRate !== null && " | "}
                {o.extraKmRate !== null && <>Post limit: <strong>{rupees(o.extraKmRate)}/km</strong></>}
              </span>
            </li>
          )}
        </ul>

        {showRaw && (
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer text-muted-foreground">Raw data (development only)</summary>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-muted p-3">{JSON.stringify(o.raw, null, 2)}</pre>
          </details>
        )}
      </div>

      <div className="flex flex-col items-start border-t pt-4 sm:col-span-2 lg:col-span-1 lg:items-end lg:border-t-0 lg:pt-0 lg:text-right">
        <p className="mt-1 text-4xl font-extrabold tracking-tight text-brand-text">{rupees(price)}</p>
        {o.tax !== null && <p className="mt-1 text-xs text-muted-foreground">Includes {rupees(o.tax)} charges and taxes</p>}

        {href ? (
          <ButtonLink href={href} size="none" className="mt-4 h-11 w-full rounded-lg px-8 text-sm uppercase tracking-wide lg:w-40">
            Select Car
          </ButtonLink>
        ) : (
          <span className="mt-4 text-xs text-muted-foreground">Cannot book this option right now</span>
        )}
      </div>
    </article>
  );
}
