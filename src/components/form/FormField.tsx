// components/form/FormField.tsx: the label, box, icon, hint and error around ONE input. Every form input uses it,
// so all forms look and behave the same. Styling: the .field-* classes in app/globals.css.
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/utils/cn";
import { FormError } from "@/components/common/FormError";
import { Icon, type IconComponent } from "@/components/icons";

export type FormFieldProps = {
  /** The input's id (the label points at it; the error and hint ids are made from it). */
  id: string;
  label: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  /** Adds " *" to the label. */
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  icon?: IconComponent;
  iconClassName?: string;
  /** Shows the dropdown arrow (for <select>). */
  select?: boolean;
  /** Something inside the box on the right, e.g. the password show/hide button. */
  end?: ReactNode;
  className?: string;
  children: ReactNode;
};

export const errorId = (id: string) => `${id}-error`;
export const hintId = (id: string) => `${id}-hint`;

/** aria-* props for the input inside a FormField. */
export function describedBy(id: string, error?: string, hint?: ReactNode) {
  const ids = [error ? errorId(id) : "", hint && !error ? hintId(id) : ""].filter(Boolean).join(" ");
  return { "aria-invalid": error ? true : undefined, "aria-describedby": ids || undefined };
}

export function FormField({
  id,
  label,
  hideLabel,
  required,
  hint,
  error,
  icon: ItemIcon,
  iconClassName,
  select,
  end,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "field-label"}>
        {label}
        {required && " *"}
      </label>
      <div
        className="field-control"
        data-icon={ItemIcon ? "" : undefined}
        data-select={select ? "" : undefined}
        data-invalid={error ? "" : undefined}
      >
        {ItemIcon && <Icon icon={ItemIcon} className={cn("field-icon field-icon-start", iconClassName)} />}
        {children}
        {select && <Icon icon={ChevronDown} className="field-icon field-icon-end" />}
        {end}
      </div>
      {hint && !error && (
        <p id={hintId(id)} className="mt-1 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <FormError as="span" id={errorId(id)}>
        {error}
      </FormError>
    </div>
  );
}
