"use client";

import { PATTERNS } from "@/config/validation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { logout, useSession } from "@/lib/auth";
import { saveProfile, useProfile } from "@/lib/profile";

export default function ProfileForm() {
  const profile = useProfile();
  const session = useSession();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const email = String(f.get("email")).trim();
    const found: Record<string, string> = {};
    if (name.length < 2) found.name = "Enter your full name";
    if (email && !PATTERNS.email.test(email)) found.email = "Enter a valid email";
    setErrors(found);
    setSaved(false);
    if (Object.keys(found).length) return;
    saveProfile({ ...profile, name, email });
    setSaved(true);
  };

  // key re-mounts the form once stored values load, so defaultValue picks them up.
  return (
    <>
      {!profile.name && (
        <p role="status" className="panel mb-4 max-w-lg bg-brand-light p-4 text-sm text-brand-text">
          Welcome! Add your name to complete your profile.
        </p>
      )}
      <form key={profile.name + profile.email} onSubmit={onSubmit} noValidate className="panel max-w-lg space-y-4 p-6">
      <div>
        <label htmlFor="p-mobile" className="field-label">Mobile number</label>
        <div className="field-control"><input id="p-mobile" value={session?.mobile || profile.mobile || "Not added yet"} readOnly disabled /></div>
        <p className="mt-1 text-xs text-muted-foreground">Verified with the one-time code you used to log in.</p>
      </div>
      <div>
        <label htmlFor="p-name" className="field-label">Full name</label>
        <div className="field-control" data-invalid={errors.name ? "" : undefined}>
          <input id="p-name" name="name" defaultValue={profile.name} autoComplete="name" />
        </div>
        {errors.name && <span role="alert" className="field-error">{errors.name}</span>}
      </div>
      <div>
        <label htmlFor="p-email" className="field-label">Email (optional)</label>
        <div className="field-control" data-invalid={errors.email ? "" : undefined}>
          <input id="p-email" name="email" type="email" defaultValue={profile.email} autoComplete="email" />
        </div>
        {errors.email && <span role="alert" className="field-error">{errors.email}</span>}
      </div>
      <button type="submit" className="btn btn-solid btn-pill">Save changes</button>
      {saved && <p role="status" className="text-sm text-brand-text">Profile saved.</p>}
      </form>
      <button
        type="button"
        onClick={() => {
          logout();
          router.replace("/login");
        }}
        className="btn btn-pill mt-6 border border-destructive text-destructive hover:bg-destructive/10 md:hidden"
      >
        Logout
      </button>
    </>
  );
}
