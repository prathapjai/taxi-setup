"use client";

import { CalendarDays, Clock3 } from "lucide-react";
import { useId, type InputHTMLAttributes } from "react";
import { useController, type FieldValues } from "react-hook-form";
import { toLocalISO } from "@/shared/utils/format-date";
import { FormField, describedBy } from "./FormField";
import type { ControlProps } from "./types";

type NativeInput = Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "defaultValue" | "onChange" | "type" | "id" | "min">;

const INPUT_TYPE = { date: "date", time: "time", datetime: "datetime-local" } as const;

export type DatePickerProps<T extends FieldValues> = ControlProps<T> &
  NativeInput & {
    /** date = "2026-10-20", time = "18:35", datetime = "2026-10-20T18:35" (the value is that string). */
    mode?: keyof typeof INPUT_TYPE;
    /** Earliest value, in the same format as the value. */
    min?: string;
    /** No past dates: the earliest value becomes "now" (set in the browser, so server and browser HTML match). */
    disablePast?: boolean;
  };

/** The browser's own date / time / date-time picker, tied to a react-hook-form field. */
export function DatePicker<T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  required,
  hint,
  icon,
  iconClassName,
  error,
  className,
  onValueChange,
  mode = "date",
  min,
  disablePast,
  ...input
}: DatePickerProps<T>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const message = error || fieldState.error?.message;

  // A callback ref: the "now" minimum is only known in the browser.
  const setRef = (el: HTMLInputElement | null) => {
    field.ref(el);
    if (!el) return;
    const earliest = disablePast && mode !== "time" ? toLocalISO(new Date(), mode === "datetime") : "";
    el.min = min || earliest;
  };

  return (
    <FormField
      id={id}
      label={label}
      hideLabel={hideLabel}
      required={required}
      hint={hint}
      error={message}
      icon={icon ?? (mode === "time" ? Clock3 : CalendarDays)}
      iconClassName={iconClassName}
      className={className}
    >
      <input
        {...input}
        id={id}
        type={INPUT_TYPE[mode]}
        name={field.name}
        ref={setRef}
        value={field.value ?? ""}
        onBlur={field.onBlur}
        onChange={(e) => {
          field.onChange(e.target.value);
          onValueChange?.(e.target.value);
        }}
        {...describedBy(id, message, hint)}
      />
    </FormField>
  );
}
