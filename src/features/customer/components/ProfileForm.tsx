"use client";

import { useProfileForm } from "../hooks/use-profile-form";
import { Button } from "@/components/common/Button";
import { FormField, TextInput } from "@/components/form";

export default function ProfileForm() {
  const { profile, mobile, control, saved, submit, signOut } = useProfileForm();

  return (
    <>
      {!profile.name && (
        <p role="status" className="panel mb-4 max-w-lg bg-brand-light p-4 text-sm text-brand-text">
          Welcome! Add your name to complete your profile.
        </p>
      )}
      <form onSubmit={submit} noValidate className="panel max-w-lg space-y-4 p-6">
      <FormField id="p-mobile" label="Mobile number" hint="Verified with the one-time code you used to log in.">
        <input id="p-mobile" value={mobile || "Not added yet"} readOnly disabled />
      </FormField>
      <TextInput control={control} name="name" label="Full name" autoComplete="name" />
      <TextInput control={control} name="email" label="Email (optional)" type="email" autoComplete="email" />
      <Button type="submit">Save changes</Button>
      {saved && <p role="status" className="text-sm text-brand-text">Profile saved.</p>}
      </form>
      <Button
        variant="danger"
        onClick={signOut}
        className="mt-6 md:hidden"
      >
        Logout
      </Button>
    </>
  );
}
