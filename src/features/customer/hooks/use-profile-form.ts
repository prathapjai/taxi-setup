"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { logout, useSession } from "@/shared/auth";
import { saveProfile, useProfile } from "@/shared/auth/profile";
import { profileSchema, type ProfileValues } from "../schemas/profile.schema";

/**
 * The customer's profile (react-hook-form + zod): saved values, checking and saving a change, and logging out.
 * The saved name and email fill the form once they load, without overwriting anything being typed.
 */
export function useProfileForm() {
  const profile = useProfile();
  const session = useSession();
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", email: "" },
    values: { name: profile.name, email: profile.email },
    resetOptions: { keepDirtyValues: true },
  });

  const submit = form.handleSubmit(
    ({ name, email }) => {
      saveProfile({ ...profile, name, email });
      setSaved(true);
    },
    () => setSaved(false),
  );

  const signOut = () => {
    logout();
    router.replace("/login");
  };

  return {
    profile,
    mobile: session?.mobile || profile.mobile,
    control: form.control,
    saved,
    submit,
    signOut,
  };
}
