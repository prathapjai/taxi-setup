import type { Metadata } from "next";
import LegalPage from "@/features/marketing/components/legal/LegalPage";
import { termsAndConditions } from "@/features/marketing/components/legal/legalContent";

export const metadata: Metadata = {
  title: "Terms & Conditions | GoCabxi",
  description:
    "The terms governing GoCabxi bookings, fares, cancellations and conduct.",
};

export default function TermsPage() {
  return <LegalPage {...termsAndConditions} />;
}
