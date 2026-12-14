import type { Metadata } from "next";
import CustomerShell from "@/features/customer/components/CustomerShell";

export const metadata: Metadata = {
  title: "My account | GoCabxi",
  robots: { index: false }, // private area: keep out of Google
};

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>;
}
