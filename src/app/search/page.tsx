// Select Car: REAL fares from the GoCabxi API.
//   Home form -> /search?type=...&from=...  -> POST /quotes -> one card per vehicle -> /book
// The old demo-fare version is kept at /search-demo.
import type { Metadata } from "next";
import { Suspense } from "react";
import BenefitsBar from "@/features/search/components/BenefitsBar";
import LiveCarCard from "@/features/quotes/components/LiveCarCard";
import SearchHeader from "@/features/search/components/SearchHeader";
import { fetchCities } from "@/features/cities/api/cities.server";
import { requestQuote } from "@/features/quotes/api/quotes.server";
import { readOptions, readQuoteId } from "@/features/quotes/utils/read-options";
import { buildQuoteRequest } from "@/features/quotes/utils/build-quote-request";
import { parseSearch, type RawParams } from "@/features/search/utils/search";
import { ButtonLink } from "@/components/common/Button";

export const metadata: Metadata = { title: "Select Car | GoCabxi", robots: { index: false } };

type PageProps = { searchParams: Promise<RawParams> };

export default function SearchPage({ searchParams }: PageProps) {
  // searchParams is request-time data, so it must be read inside <Suspense>.
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

function Notice({ title, text, action }: { title: string; text: string; action?: string }) {
  return (
    <div className="site-container py-16 text-center">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      <ButtonLink href="/" className="mt-6 h-11">{action ?? "Change trip details"}</ButtonLink>
    </div>
  );
}

async function Results({ searchParams }: PageProps) {
  const raw = await searchParams;
  const query = parseSearch(raw); // only used for the header (title, dates)

  if (!query) {
    return <Notice title="We couldn’t read your trip details" text="Please fill in the booking form again to see available cabs." action="Back to booking" />;
  }

  /* 1. cities from the API (public call, no login needed) */
  const cities = await fetchCities();

  /* 2. the form URL -> request body for POST /quotes */
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const built = buildQuoteRequest(flat, cities);
  if (!built.ok) return <Notice title="We cannot price this trip" text={built.error} />;

  /* 3. ask the API for fares (the service turns any failure into a safe message) */
  const result = await requestQuote(built.body);
  if (!result.ok) return <Notice title="Could not get fares" text={result.message} />;

  const quote = result.data;
  const quoteId = readQuoteId(quote);
  const options = readOptions(quote).sort((a, b) => (a.total ?? a.fare ?? Infinity) - (b.total ?? b.fare ?? Infinity));

  return (
    <>
      <SearchHeader query={query} />

      <div className="site-container space-y-5 py-6">
        <BenefitsBar />

        {options.length === 0 && (
          <div className="panel p-8 text-center">
            <h2 className="text-lg font-bold">No cabs available for this trip</h2>
            <p className="mt-1 text-sm text-muted-foreground">We do not have a fare for this route yet. Try a different trip or call us.</p>
            <ButtonLink href="/" className="mt-4 h-11">Change trip details</ButtonLink>
          </div>
        )}

        <ul className="space-y-4">
          {options.map((o, i) => (
            <li key={o.vehicleCategoryId ?? i}>
              <LiveCarCard
                option={o}
                href={quoteId && o.vehicleCategoryId ? `/book?quote=${encodeURIComponent(quoteId)}&vehicle=${encodeURIComponent(o.vehicleCategoryId)}` : null}
              />
            </li>
          ))}
        </ul>

        <p className="text-center text-xs text-muted-foreground">
          Fares are valid for 15 minutes. The final fare is confirmed when you book.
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
