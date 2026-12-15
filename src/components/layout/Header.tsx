import { Suspense } from "react";
import Link from "next/link";
import { MapPin, Menu, Phone } from "lucide-react";
import Logo from "@/components/common/Logo";
import { navItems, siteConfig } from "@/config/site";
import AccountLink from "./AccountLink";
import MobileMenu from "./MobileMenu";
import NavLinks from "./NavLinks";
import { ButtonLink } from "@/components/common/Button";
import { Icon } from "@/components/icons";

/** The same links as NavLinks, without the selected tab. */
function NavLinksFallback() {
  return navItems.map((item) => (
    <Link key={item.trip} href={siteConfig.routes.booking} className="nav-link">
      {item.label}
    </Link>
  ));
}

function MobileMenuFallback() {
  return (
    <button type="button" disabled aria-label="Open navigation menu" className="icon-btn">
      <Icon icon={Menu} size={25} />
    </button>
  );
}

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
          {/* NavLinks and MobileMenu read the page address, which is not known while a [reference] page is
              prerendered, so each needs <Suspense>. The fallbacks look the same, so nothing jumps. */}
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>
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
          <Suspense fallback={<MobileMenuFallback />}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
