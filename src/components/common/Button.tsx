// components/common/Button.tsx: the site's buttons, built on the .btn classes in app/globals.css.
//
//   <Button>Save</Button>                                     solid pill (the default)
//   <Button variant="outline" onClick={retry}>Try again</Button>
//   <Button type="submit" size="cta" loading={busy} loadingText="Booking...">Confirm booking</Button>
//   <ButtonLink href="/#booking">Search again</ButtonLink>    a link that looks like a button
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

export type ButtonVariant = "solid" | "outline" | "danger" | "accent" | "highlight" | "light";
/** pill = compact rounded button; cta = full-width main action; none = only the colours (size it with className). */
export type ButtonSize = "pill" | "cta" | "none";

type Look = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

/** The class list for a button look. Use it when the element cannot be <Button> (e.g. a <label> or <summary>). */
export const buttonClass = ({ variant = "solid", size = "pill", className }: Look = {}) =>
  cn("btn", `btn-${variant}`, size !== "none" && `btn-${size}`, className);

type ButtonProps = Omit<ComponentProps<"button">, "className"> &
  Look & {
    /** Shows `loadingText` and disables the button while an action runs. */
    loading?: boolean;
    loadingText?: string;
  };

export function Button({ variant, size, className, loading = false, loadingText, disabled, type = "button", children, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & Look;

export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size, className })} {...rest} />;
}
