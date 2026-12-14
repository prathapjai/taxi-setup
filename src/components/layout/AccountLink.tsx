"use client";

import Link from "next/link";
import { useSession } from "@/shared/auth";

type AccountLinkProps = { className?: string; onClick?: () => void };

/** "Login" when logged out, "My Account" when logged in. Renders nothing for the first paint (no flicker). */
export default function AccountLink({ className = "link-body whitespace-nowrap text-sm font-medium", onClick }: AccountLinkProps) {
  const session = useSession(); // undefined = checking
  if (session === undefined) return null;

  return session ? (
    <Link href="/customer" onClick={onClick} className={className}>My Account</Link>
  ) : (
    <Link href="/login" onClick={onClick} className={className}>Login</Link>
  );
}
