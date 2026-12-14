import type { Metadata } from "next";
import PageHeading from "@/components/customer/PageHeading";
import ProfileForm from "@/components/customer/ProfileForm";

export const metadata: Metadata = { title: "Profile | GoCabxi" };

export default function ProfilePage() {
  return (
    <>
      <PageHeading title="Profile" />
      <ProfileForm />
    </>
  );
}
