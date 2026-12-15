// components/icons/create-icon.tsx: makes our own SVG icon that behaves exactly like a lucide icon
// (same props: size, color, strokeWidth, className), so <Icon icon={...} /> and every input `icon` prop take it.
import type { ReactNode } from "react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/shared/utils/cn";

type CreateIconOptions = {
  viewBox?: string;
  /** Filled shapes (logos) instead of lucide-style 2px strokes. */
  filled?: boolean;
};

export function createIcon(displayName: string, children: ReactNode, { viewBox = "0 0 24 24", filled = false }: CreateIconOptions = {}) {
  function CustomIcon({ size = 24, color = "currentColor", strokeWidth = 2, absoluteStrokeWidth, className, ...rest }: LucideProps) {
    const stroke = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox={viewBox}
        fill={filled ? color : "none"}
        stroke={filled ? "none" : color}
        strokeWidth={filled ? undefined : stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("lucide", `lucide-${displayName.replace(/Icon$/, "").replace(/[A-Z]/g, (c, i) => (i ? "-" : "") + c.toLowerCase())}`, className)}
        {...rest}
      >
        {children}
      </svg>
    );
  }
  CustomIcon.displayName = displayName;
  return CustomIcon;
}
