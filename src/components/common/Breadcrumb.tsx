import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Icon } from "@/components/icons";

type Crumb = { label: string; href?: string };

/** Home > Select Car. The last item (no href) is the current page. */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-xs text-muted-foreground">
        {items.map(({ label, href }, i) => (
          <li key={label} className="flex items-center gap-1">
            {i > 0 && <Icon icon={ChevronRight} size="xs" />}
            {href ? (
              <Link href={href} className="link-muted">
                {label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-foreground">
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
