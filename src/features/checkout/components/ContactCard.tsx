"use client";

import { LIMITS } from "@/config/validation";
import { Mail, MapPin, Plus, User, Users } from "lucide-react";
import Field from "@/components/common/Field";
import { countryCodes } from "@/config/addons";
import { type ContactErrors, type ContactValues } from "@/features/checkout/utils/booking";
import { FormError } from "@/components/common/FormError";

type ContactCardProps = {
  values: ContactValues;
  errors: ContactErrors;
  onChange: (key: keyof ContactValues, value: string) => void;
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
  values,
  errors,
  onChange,
  needsDrop,
  showAlt,
  showGst,
  onToggleAlt,
  onToggleGst,
  maxPassengers,
  mobileVerify,
}: ContactCardProps) {
  const bind = (key: keyof ContactValues) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange(key, e.target.value),
  });

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="contact-heading">
      <h2 id="contact-heading" className="border-b pb-3 text-lg font-bold">
        Contact &amp; Pickup Details
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Full name" icon={User} error={errors.name}>
          <input
            type="text"
            autoComplete="name"
            placeholder="Full name"
            {...bind("name")}
          />
        </Field>

        <div className="grid grid-cols-[96px_1fr] gap-3">
          <Field label="Code" select>
            <select {...bind("countryCode")}>
              {countryCodes.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mobile no." error={errors.mobile}>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="Mobile no."
              maxLength={15}
              {...bind("mobile")}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">{mobileVerify}</div>

        <Field label="Email ID" icon={Mail} error={errors.email}>
          <input
            type="email"
            autoComplete="email"
            placeholder="Email ID"
            {...bind("email")}
          />
        </Field>

        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            onClick={onToggleAlt}
            aria-expanded={showAlt}
            className="chip chip-soft h-12 px-4 focus-ring"
          >
            <Plus size={14} aria-hidden="true" />
            Alternate email
          </button>
          <button
            type="button"
            onClick={onToggleGst}
            aria-expanded={showGst}
            className="chip chip-soft h-12 px-4 focus-ring"
          >
            <Plus size={14} aria-hidden="true" />
            Add GST
          </button>
        </div>

        {showAlt && (
          <Field label="Alternate email" icon={Mail} error={errors.altEmail}>
            <input
              type="email"
              placeholder="Alternate email"
              {...bind("altEmail")}
            />
          </Field>
        )}
        {showGst && (
          <Field label="GST number" error={errors.gst}>
            <input
              type="text"
              placeholder="15-character GSTIN"
              maxLength={15}
              {...bind("gst")}
            />
          </Field>
        )}

        <div className="sm:col-span-2">
          <Field label="Pickup location" icon={MapPin} error={errors.pickup}>
            <input
              type="text"
              autoComplete="off"
              placeholder="Pickup location"
              {...bind("pickup")}
            />
          </Field>
        </div>

        {needsDrop && (
          <div className="sm:col-span-2">
            <Field
              label="Drop location"
              icon={MapPin}
              iconClassName="text-highlight"
              error={errors.drop}
            >
              <input
                type="text"
                autoComplete="off"
                placeholder="Drop location"
                {...bind("drop")}
              />
            </Field>
          </div>
        )}

        <Field label="Passengers" icon={Users} select error={errors.passengers}>
          <select {...bind("passengers")}>
            {Array.from({ length: maxPassengers }, (_, i) => i + 1).map((n) => (
              <option key={n} value={String(n)}>
                {n} {n === 1 ? "passenger" : "passengers"}
              </option>
            ))}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <label htmlFor="special-instructions" className="field-label">
            Special instructions <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <div className="field-control" data-invalid={errors.instructions ? "" : undefined}>
            <textarea
              id="special-instructions"
              rows={3}
              maxLength={LIMITS.instructionsMax}
              placeholder="e.g. child seat needed, extra luggage, please call before arriving"
              aria-invalid={errors.instructions ? true : undefined}
              className="h-auto min-h-24 py-2"
              {...bind("instructions")}
            />
          </div>
          {errors.instructions && <FormError as="span">{errors.instructions}</FormError>}
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {values.instructions.length}/{LIMITS.instructionsMax}
          </p>
        </div>
      </div>
    </section>
  );
}
