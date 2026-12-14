import type { Metadata } from "next";
import Notifications from "@/components/customer/Notifications";
import PageHeading from "@/components/customer/PageHeading";

export const metadata: Metadata = { title: "Notifications | GoCabxi" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeading title="Notifications" />
      <Notifications />
    </>
  );
}
