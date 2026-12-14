"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PATTERNS } from "@/config/validation";
import { logout, useSession } from "@/shared/auth";
import { saveProfile, useProfile } from "@/shared/auth/profile";

/** The customer's profile: saved values, checking and saving a change, and logging out. */
export function useProfileForm() {
  const profile = useProfile();
  const session = useSession();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const save = (input: { name: string; email: string }) => {
    const name = input.name.trim();
    const email = input.email.trim();
    const found: Record<string, string> = {};
    if (name.length < 2) found.name = "Enter your full name";
    if (email && !PATTERNS.email.test(email)) found.email = "Enter a valid email";
    setErrors(found);
    setSaved(false);
    if (Object.keys(found).length) return;
    saveProfile({ ...profile, name, email });
    setSaved(true);
  };

  const signOut = () => {
    logout();
    router.replace("/login");
  };

  return { profile, mobile: session?.mobile || profile.mobile, errors, saved, save, signOut };
}
