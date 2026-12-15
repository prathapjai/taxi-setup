import type { Metadata } from "next";
import LegalPage from "@/features/marketing/components/legal/LegalPage";
import { privacyPolicy } from "@/features/marketing/components/legal/legalContent";

export const metadata: Metadata = {
  title: "Privacy Policy | GoCabxi",
  description:
    "How GoCabxi collects, uses and protects your information when you use our cab-booking services.",
};

export default function PrivacyPolicyPage() {
  return <LegalPage {...privacyPolicy} />;
}
