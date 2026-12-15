"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { useController, type FieldValues } from "react-hook-form";
import { FormField, describedBy } from "./FormField";
import type { ControlProps } from "./types";

export type SelectOption = { value: string; label: string; disabled?: boolean };

type NativeSelect = Omit<SelectHTMLAttributes<HTMLSelectElement>, "name" | "value" | "defaultValue" | "onChange" | "id" | "multiple">;

export type SelectProps<T extends FieldValues> = ControlProps<T> &
  NativeSelect & {
    /** Plain strings are used as both value and label. */
    options: readonly (SelectOption | string)[];
    /** A first "Choose..." row with the value "". `placeholderDisabled` stops it being picked again. */
    placeholder?: string;
    placeholderDisabled?: boolean;
  };

const toOption = (o: SelectOption | string): SelectOption => (typeof o === "string" ? { value: o, label: o } : o);

/** A dropdown tied to a react-hook-form field. The value is always a string. */
export function Select<T extends FieldValues>({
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
  options,
  placeholder,
  placeholderDisabled,
  ...select
}: SelectProps<T>) {
  const id = useId();
  const {
    field: { ref, ...field },
    fieldState,
  } = useController({ control, name });
  const message = error || fieldState.error?.message;

  return (
    <FormField id={id} label={label} hideLabel={hideLabel} required={required} hint={hint} error={message} icon={icon} iconClassName={iconClassName} className={className} select>
      <select
        {...select}
        id={id}
        name={field.name}
        ref={ref}
        value={field.value ?? ""}
        onBlur={field.onBlur}
        onChange={(e) => {
          field.onChange(e.target.value);
          onValueChange?.(e.target.value);
        }}
        {...describedBy(id, message, hint)}
      >
        {placeholder !== undefined && (
          <option value="" disabled={placeholderDisabled}>
            {placeholder}
          </option>
        )}
        {options.map(toOption).map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
