"use client";

import { useId, type TextareaHTMLAttributes } from "react";
import { useController, type FieldValues } from "react-hook-form";
import { FormField, describedBy } from "./FormField";
import type { ControlProps } from "./types";

type NativeTextArea = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "value" | "defaultValue" | "onChange" | "id">;

/** A multi-line box tied to a react-hook-form field. `showCount` adds "12/300" under it (needs maxLength). */
export function TextArea<T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  required,
  hint,
  error,
  className,
  onValueChange,
  rows = 4,
  showCount,
  ...textarea
}: ControlProps<T> & NativeTextArea & { showCount?: boolean }) {
  const id = useId();
  const {
    field: { ref, ...field },
    fieldState,
  } = useController({ control, name });
  const message = error || fieldState.error?.message;
  const value: string = field.value ?? "";

  return (
    <FormField id={id} label={label} hideLabel={hideLabel} required={required} hint={hint} error={message} className={className}>
      <textarea
        {...textarea}
        id={id}
        rows={rows}
        name={field.name}
        ref={ref}
        value={value}
        onBlur={field.onBlur}
        onChange={(e) => {
          field.onChange(e.target.value);
          onValueChange?.(e.target.value);
        }}
        className="h-auto min-h-24 resize-y py-2 pb-6"
        {...describedBy(id, message, hint)}
      />
      {showCount && textarea.maxLength ? (
        <span className="pointer-events-none absolute bottom-2 right-3 text-xs text-muted-foreground" aria-hidden="true">
          {value.length}/{textarea.maxLength}
        </span>
      ) : null}
    </FormField>
  );
}
