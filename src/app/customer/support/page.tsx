import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, Phone, type LucideIcon } from "lucide-react";
import PageHeading from "@/features/customer/components/PageHeading";
import SupportForm from "@/features/customer/components/SupportForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Support | GoCabxi" };

const cards: { href: string; title: string; text: string; icon: LucideIcon; external?: boolean }[] = [
  { href: siteConfig.phone.href, title: "Call us", text: siteConfig.phone.label, icon: Phone, external: true },
  { href: "/contact", title: "Contact page", text: "General questions", icon: MessageSquare },
  { href: "/cancellation-policy", title: "Refund policy", text: "How cancellations work", icon: Mail },
];

export default function SupportPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Support" description="Quote your booking reference so we can help faster." />

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ href, title, text, icon: Icon, external }) => {
          const body = (
            <>
              <span className="icon-tile icon-tile-soft"><Icon size={20} aria-hidden="true" /></span>
              <strong>{title}</strong>
              <span className="text-sm text-body">{text}</span>
            </>
          );
          const cls = "panel flex flex-col gap-2 p-5 transition-colors hover:border-brand";
          return external ? (
            <a key={title} href={href} className={cls}>{body}</a>
          ) : (
            <Link key={title} href={href} className={cls}>{body}</Link>
          );
        })}
      </div>

      <SupportForm />
    </div>
  );
}
