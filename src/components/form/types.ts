// Props every react-hook-form input shares.
import type { IconComponent } from "@/components/icons";
import type { ReactNode } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

export type ControlProps<T extends FieldValues> = {
  /**
   * From useForm(): `const { control } = useForm(...)`. Any context and any schema OUTPUT type is accepted
   * (zod schemas may transform the values), the inputs only read and write the form VALUES (T).
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, any, any>;
  /** The field's name in the form values. */
  name: FieldPath<T>;
  label: string;
  hideLabel?: boolean;
  required?: boolean;
  hint?: ReactNode;
  icon?: IconComponent;
  iconClassName?: string;
  /** Shown instead of the field's own validation message (e.g. an error from the server). */
  error?: string;
  /** Extra classes for the outer wrapper (grid spans, widths). */
  className?: string;
  /** Called with the new value after every change (e.g. to clear a server error). */
  onValueChange?: (value: string) => void;
};
