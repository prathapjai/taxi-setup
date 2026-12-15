// components/common/Chip.tsx: small rounded label for statuses and tags (the .chip classes in app/globals.css).
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

export type ChipTone = "soft" | "highlight" | "dark" | "muted" | "danger";

type ChipProps = ComponentProps<"span"> & { tone?: ChipTone };

export function Chip({ tone = "soft", className, ...rest }: ChipProps) {
  return <span className={cn("chip", `chip-${tone}`, className)} {...rest} />;
}
