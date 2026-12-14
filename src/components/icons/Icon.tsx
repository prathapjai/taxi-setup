// components/icons/Icon.tsx: the ONE way to show an icon. Works with any lucide-react icon and with our own
// (createIcon), gives them a fixed size scale, and gets accessibility right by default:
//   decorative  <Icon icon={MapPin} />                    -> aria-hidden (the text next to it says it all)
//   meaningful  <Icon icon={Search} label="Search" />     -> role="img" + aria-label
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

/** Any lucide icon, or one made with createIcon. */
export type IconComponent = ComponentType<LucideProps>;

/** Pixel sizes. Prefer a name; a number is allowed for one-off sizes. */
export const ICON_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
} as const;
export type IconSize = keyof typeof ICON_SIZES;

export type IconProps = Omit<LucideProps, "size"> & {
  icon: IconComponent;
  /** Default "md" (16px). */
  size?: IconSize | number;
  /** Give it a label ONLY when the icon is the only thing saying what something is or does. */
  label?: string;
};

export const iconPixels = (size: IconSize | number = "md") => (typeof size === "number" ? size : ICON_SIZES[size]);

export function Icon({ icon: Glyph, size = "md", label, ...rest }: IconProps) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  return <Glyph size={iconPixels(size)} focusable="false" {...a11y} {...rest} />;
}
