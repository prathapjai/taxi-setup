"use client";

import { LIMITS } from "@/config/validation";
import { Mail, MapPin, Plus, User, Users } from "lucide-react";
import { countryCodes } from "@/config/addons";
import type { ContactValues } from "@/features/checkout/utils/booking";
import { Select, TextArea, TextInput, digitsOnly, type ControlProps } from "@/components/form";
import { Icon } from "@/components/icons";

type ContactCardProps = {
  /** The checkout form's control (useCheckout). */
  control: ControlProps<ContactValues>["control"];
  needsDrop: boolean;
  showAlt: boolean;
  showGst: boolean;
  onToggleAlt: () => void;
  onToggleGst: () => void;
  /** The chosen car's seats = most passengers allowed. */
  maxPassengers: number;
  /** The OTP block (send code, enter code, verified). Rendered under the mobile field. */
  mobileVerify: React.ReactNode;
};

export default function ContactCard({
  control,
  needsDrop,
  showAlt,
  showGst,
  onToggleAlt,
  onToggleGst,
  maxPassengers,
  mobileVerify,
}: ContactCardProps) {
  const passengerOptions = Array.from({ length: maxPassengers }, (_, i) => i + 1).map((n) => ({
    value: String(n),
    label: `${n} ${n === 1 ? "passenger" : "passengers"}`,
  }));

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="contact-heading">
      <h2 id="contact-heading" className="border-b pb-3 text-lg font-bold">
        Contact &amp; Pickup Details
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <TextInput control={control} name="name" label="Full name" icon={User} autoComplete="name" placeholder="Full name" />

        <div className="grid grid-cols-[96px_1fr] gap-3">
          <Select control={control} name="countryCode" label="Code" options={countryCodes} />
          <TextInput
            control={control}
            name="mobile"
            label="Mobile no."
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="Mobile no."
            maxLength={15}
            sanitize={digitsOnly}
          />
        </div>

        <div className="sm:col-span-2">{mobileVerify}</div>

        <TextInput control={control} name="email" label="Email ID" type="email" icon={Mail} autoComplete="email" placeholder="Email ID" />

        <div className="flex flex-wrap items-end gap-3">
          <button type="button" onClick={onToggleAlt} aria-expanded={showAlt} className="chip chip-soft h-12 px-4 focus-ring">
            <Icon icon={Plus} size="sm" />
            Alternate email
          </button>
          <button type="button" onClick={onToggleGst} aria-expanded={showGst} className="chip chip-soft h-12 px-4 focus-ring">
            <Icon icon={Plus} size="sm" />
            Add GST
          </button>
        </div>

        {showAlt && (
          <TextInput control={control} name="altEmail" label="Alternate email" type="email" icon={Mail} placeholder="Alternate email" />
        )}
        {showGst && (
          <TextInput
            control={control}
            name="gst"
            label="GST number"
            placeholder="15-character GSTIN"
            maxLength={15}
            inputClassName="uppercase placeholder:normal-case"
          />
        )}

        <TextInput
          control={control}
          name="pickup"
          label="Pickup location"
          icon={MapPin}
          autoComplete="off"
          placeholder="Pickup location"
          className="sm:col-span-2"
        />

        {needsDrop && (
          <TextInput
            control={control}
            name="drop"
            label="Drop location"
            icon={MapPin}
            iconClassName="text-highlight"
            autoComplete="off"
            placeholder="Drop location"
            className="sm:col-span-2"
          />
        )}

        <Select control={control} name="passengers" label="Passengers" icon={Users} options={passengerOptions} />

        <TextArea
          control={control}
          name="instructions"
          label="Special instructions (optional)"
          rows={3}
          maxLength={LIMITS.instructionsMax}
          showCount
          placeholder="e.g. child seat needed, extra luggage, please call before arriving"
          className="sm:col-span-2"
        />
      </div>
    </section>
  );
}
