import type { Metadata } from "next";
import Overview from "@/components/customer/Overview";

export const metadata: Metadata = { title: "My account | GoCabxi" };

export default function CustomerPage() {
  return <Overview />;
}
