import type { Metadata } from "next";
import { Suspense } from "react";
import BenefitsBar from "@/features/search/components/BenefitsBar";
import CarCard from "@/features/search/components/CarCard";
import SearchHeader from "@/features/search/components/SearchHeader";
import { getQuotes, parseSearch, type RawParams } from "@/features/search/utils/search";
import { ButtonLink } from "@/components/common/Button";

export const metadata: Metadata = {
  title: "Select Car (demo fares) | GoCabxi",
  robots: { index: false },
};

type PageProps = { searchParams: Promise<RawParams> };

export default function SearchPage({ searchParams }: PageProps) {
  // searchParams is request-time data, so it must be read inside <Suspense>.
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: PageProps) {
  const raw = await searchParams;
  const query = parseSearch(raw);

  if (!query) {
    return (
      <div className="site-container py-20 text-center">
        <h1 className="text-2xl font-extrabold">
          We couldn’t read your trip details
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please fill in the booking form again to see available cabs.
        </p>
        <ButtonLink href="/" className="mt-6 h-11">
          Back to booking
        </ButtonLink>
      </div>
    );
  }

  const quotes = getQuotes(query);

  // Pass the whole search along to the next step, plus the chosen car.
  const carry = new URLSearchParams(
    Object.entries(raw).flatMap(([k, v]) =>
      typeof v === "string" ? [[k, v]] : [],
    ),
  );

  return (
    <>
      <SearchHeader query={query} />

      <div className="site-container space-y-5 py-6">
        <BenefitsBar />

        {quotes.length === 0 && (
          <div className="panel p-8 text-center">
            <h2 className="text-lg font-bold">No cabs available for this trip</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different date, time or route.
            </p>
            <ButtonLink href="/" className="mt-4 h-11">
              Change trip details
            </ButtonLink>
          </div>
        )}

        <ul className="space-y-4">
          {quotes.map((quote) => {
            const params = new URLSearchParams(carry);
            params.set("car", quote.car.id);
            params.set("fare", String(quote.fare));

            return (
              <li key={quote.car.id}>
                <CarCard
                  quote={quote}
                  href={`/booking?${params.toString()}`}
                  tripType={query.type}
                />
              </li>
            );
          })}
        </ul>

        <p className="text-center text-xs text-muted-foreground">
          Demo fares based on approximate distance. Final fare is confirmed at
          booking.
        </p>
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="site-container space-y-4 py-6" aria-busy="true">
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}
