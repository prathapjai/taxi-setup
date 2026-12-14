import type { Metadata } from "next";
import PageHeading from "@/features/customer/components/PageHeading";
import ProfileForm from "@/features/customer/components/ProfileForm";

export const metadata: Metadata = { title: "Profile | GoCabxi" };

export default function ProfilePage() {
  return (
    <>
      <PageHeading title="Profile" />
      <ProfileForm />
    </>
  );
}
