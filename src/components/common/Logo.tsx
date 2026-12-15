import Link from "next/link";
import { CarFront } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Icon } from "@/components/icons";

type LogoProps = {
  onClick?: () => void;
  className?: string;
};

export default function Logo({ onClick, className = "" }: LogoProps) {
  return (
    <Link
      href={siteConfig.routes.home}
      onClick={onClick}
      aria-label={`${siteConfig.name} home`}
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-sm focus-ring ${className}`}
    >
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-brand text-white">
        <Icon icon={CarFront} size={23} strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border border-background bg-highlight" />
      </span>

      <span className="text-[21px] font-extrabold tracking-tight text-foreground">
        Go<span className="text-brand">Cabxi</span>
      </span>
    </Link>
  );
}
