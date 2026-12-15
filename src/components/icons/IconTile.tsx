// components/icons/IconTile.tsx: an icon in a rounded coloured square (the .icon-tile classes in app/globals.css).
import { cn } from "@/shared/utils/cn";
import { Icon, type IconComponent, type IconSize } from "./Icon";

export type IconTileTone = "soft" | "brand" | "none";
export type IconTileSize = "sm" | "md" | "lg";

const TILE: Record<IconTileSize, { box: string; icon: IconSize | number }> = {
  sm: { box: "size-10", icon: "xl" }, // 40px box, 20px icon
  md: { box: "", icon: "xl" }, // 44px box (the .icon-tile default), 20px icon
  lg: { box: "size-14 rounded-2xl", icon: 26 }, // 56px box, 26px icon
};

type IconTileProps = {
  icon: IconComponent;
  /** soft = light brand background, brand = solid brand, none = colour it with className. Default "soft". */
  tone?: IconTileTone;
  size?: IconTileSize;
  /** Overrides the icon size the tile size picks. */
  iconSize?: IconSize | number;
  className?: string;
  iconClassName?: string;
  label?: string;
};

export function IconTile({ icon, tone = "soft", size = "md", iconSize, className, iconClassName, label }: IconTileProps) {
  const t = TILE[size];
  return (
    <span className={cn("icon-tile", tone !== "none" && `icon-tile-${tone}`, t.box, className)}>
      <Icon icon={icon} size={iconSize ?? t.icon} className={iconClassName} label={label} />
    </span>
  );
}
