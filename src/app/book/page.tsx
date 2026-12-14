// Step after "Select Car" (live): confirm passenger details, create the booking, then pay.
//   /book?quote=<quote id>&vehicle=<vehicle id>
import { PATTERNS } from "@/config/validation";
import type { Metadata } from "next";
import { Suspense } from "react";
import BookForm from "@/features/bookings/components/PassengerForm";
import { fetchQuote } from "@/features/quotes/api/quotes.server";
import { readOptions, readQuoteId, rupees } from "@/features/quotes/utils/read-options";
import { firstParam } from "@/shared/utils/search-params";
import RequireAuth from "@/features/auth/components/RequireAuth";
import { ButtonLink } from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";

export const metadata: Metadata = { title: "Confirm booking | GoCabxi", robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function BookPage({ searchParams }: Props) {
  return (
    <div className="bg-muted">
      <main className="mx-auto w-full max-w-[640px] space-y-5 px-4 py-8">
        <Suspense fallback={<LoadingState height="h-64" />}>
          <Content searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

function Problem({ title, text }: { title: string; text: string }) {
  return (
    <div className="panel p-6">
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <ButtonLink href="/#booking" className="mt-4 h-11">Search again</ButtonLink>
    </div>
  );
}

async function Content({ searchParams }: Props) {
  const sp = await searchParams;
  const quote = (firstParam(sp.quote) ?? "");
  const vehicle = (firstParam(sp.vehicle) ?? "");
  if (!PATTERNS.uuid.test(quote) || !PATTERNS.uuid.test(vehicle)) return <Problem title="Choose a car first" text="This link is incomplete." />;

  const data = await fetchQuote(quote);
  if (!data) return <Problem title="This quote is no longer available" text="Quotes last 15 minutes. Please search again to get a fresh fare." />;

  const option = readOptions(data).find((o) => o.vehicleCategoryId === vehicle);
  if (!readQuoteId(data) || !option) return <Problem title="That car is not in this quote" text="Please go back and choose a car again." />;

  // Booking needs a signed-in customer.
  return (
    <RequireAuth next={`/book?quote=${quote}&vehicle=${vehicle}`} fallback={<LoadingState height="h-64" />}>
      <div className="panel p-5">
        <p className="text-sm text-muted-foreground">You chose</p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold">{option.name}</h1>
            {option.examples && <p className="text-sm text-muted-foreground">{option.examples} or similar</p>}
          </div>
          <p className="text-2xl font-extrabold">{rupees(option.total ?? option.fare)}</p>
        </div>
        {option.tax !== null && <p className="mt-1 text-xs text-muted-foreground">Includes {rupees(option.tax)} taxes. The final fare is confirmed by the server.</p>}
      </div>
      <BookForm quoteId={quote} vehicleCategoryId={vehicle} />
    </RequireAuth>
  );
}
