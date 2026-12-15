"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";
import { useController, type FieldValues } from "react-hook-form";
import { FormField, describedBy } from "./FormField";
import type { ControlProps } from "./types";
import { Icon } from "@/components/icons";

type NativeInput = Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "defaultValue" | "onChange" | "type" | "id">;

/** A password box with a show / hide button, tied to a react-hook-form field. */
export function PasswordInput<T extends FieldValues>({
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
  autoComplete = "current-password",
  ...input
}: ControlProps<T> & NativeInput) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const {
    field: { ref, ...field },
    fieldState,
  } = useController({ control, name });
  const message = error || fieldState.error?.message;

  return (
    <FormField
      id={id}
      label={label}
      hideLabel={hideLabel}
      required={required}
      hint={hint}
      error={message}
      icon={icon}
      iconClassName={iconClassName}
      className={className}
      end={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground focus-ring"
        >
          {visible ? <Icon icon={EyeOff} /> : <Icon icon={Eye} />}
        </button>
      }
    >
      <input
        {...input}
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        name={field.name}
        ref={ref}
        value={field.value ?? ""}
        onBlur={field.onBlur}
        onChange={(e) => {
          field.onChange(e.target.value);
          onValueChange?.(e.target.value);
        }}
        className="pr-11"
        {...describedBy(id, message, hint)}
      />
    </FormField>
  );
}
