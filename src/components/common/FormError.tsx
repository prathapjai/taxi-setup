// components/common/FormError.tsx: the red message under a field or a form. Screen readers announce it (role="alert").
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

type FormErrorProps = Omit<ComponentProps<"p">, "children"> & {
  /** Nothing is rendered when empty, so it can be placed unconditionally: <FormError>{errors.email}</FormError> */
  children?: React.ReactNode;
  /** "span" inside inline layouts such as <label>. Default "p". */
  as?: "p" | "span";
};

export function FormError({ children, as: Tag = "p", className, ...rest }: FormErrorProps) {
  if (children === undefined || children === null || children === false || children === "") return null;
  return (
    <Tag role="alert" className={cn("field-error", className)} {...rest}>
      {children}
    </Tag>
  );
}
