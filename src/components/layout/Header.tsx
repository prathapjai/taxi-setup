import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import Logo from "@/components/common/Logo";
import { siteConfig } from "@/config/site";
import AccountLink from "./AccountLink";
import MobileMenu from "./MobileMenu";
import NavLinks from "./NavLinks";
import { ButtonLink } from "@/components/common/Button";
import { Icon } from "@/components/icons";

export default function Header() {
  const { phone, routes } = siteConfig;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-header-border bg-header-background print:hidden">
      <div className="site-container flex h-[76px] items-center justify-between">
        <Logo />
        <nav
          aria-label="Booking categories"
          className="hidden items-center gap-1 md:flex"
        >
          <NavLinks />
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <Link
            href={routes.myTrips}
            className="link-body whitespace-nowrap text-sm font-medium"
          >
            My Trips
          </Link>

          <AccountLink />

          <a
            href={phone.href}
            className="link-muted flex items-center gap-2 whitespace-nowrap text-sm"
          >
            <Icon icon={Phone} />
            {phone.label}
          </a>

          <ButtonLink href={routes.trackRide} variant="outline">
            <Icon icon={MapPin} />
            Track Ride
          </ButtonLink>
        </div>

        <div className="lg:hidden">
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
