"use client";

import { useId } from "react";
import { useController, type FieldValues } from "react-hook-form";
import { FormError } from "@/components/common/FormError";
import { cn } from "@/shared/utils/cn";
import type { ControlProps } from "./types";
import type { SelectOption } from "./Select";

type CheckboxProps<T extends FieldValues> = Omit<ControlProps<T>, "icon" | "iconClassName" | "hideLabel" | "onValueChange">;

/** One yes / no box tied to a boolean react-hook-form field. */
export function Checkbox<T extends FieldValues>({ control, name, label, required, hint, error, className }: CheckboxProps<T>) {
  const id = useId();
  const {
    field: { ref, ...field },
    fieldState,
  } = useController({ control, name });
  const message = error || fieldState.error?.message;
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="flex items-center gap-2 text-sm">
        <input
          id={id}
          type="checkbox"
          name={field.name}
          ref={ref}
          checked={Boolean(field.value)}
          onBlur={field.onBlur}
          onChange={(e) => field.onChange(e.target.checked)}
          aria-invalid={message ? true : undefined}
        />
        {label}
        {required && " *"}
      </label>
      {hint && !message && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <FormError as="span">{message}</FormError>
    </div>
  );
}

/** Several boxes for one string[] react-hook-form field (e.g. the days a rule applies). */
export function CheckboxGroup<T extends FieldValues>({
  control,
  name,
  label,
  required,
  hint,
  error,
  className,
  options,
}: CheckboxProps<T> & { options: readonly SelectOption[] }) {
  const { field, fieldState } = useController({ control, name });
  const message = error || fieldState.error?.message;
  const list: string[] = Array.isArray(field.value) ? field.value : [];
  return (
    <fieldset className={cn("min-w-0", className)} aria-invalid={message ? true : undefined}>
      <legend className="field-label">
        {label}
        {required && " *"}
      </legend>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => {
          const on = list.includes(o.value);
          return (
            <label key={o.value} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={on}
                disabled={o.disabled}
                onBlur={field.onBlur}
                onChange={() => field.onChange(on ? list.filter((x) => x !== o.value) : [...list, o.value])}
              />
              {o.label}
            </label>
          );
        })}
      </div>
      {hint && !message && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <FormError as="span">{message}</FormError>
    </fieldset>
  );
}
