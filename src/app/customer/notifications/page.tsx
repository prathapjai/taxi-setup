import type { Metadata } from "next";
import Notifications from "@/features/customer/components/Notifications";
import PageHeading from "@/features/customer/components/PageHeading";

export const metadata: Metadata = { title: "Notifications | GoCabxi" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeading title="Notifications" />
      <Notifications />
    </>
  );
}
