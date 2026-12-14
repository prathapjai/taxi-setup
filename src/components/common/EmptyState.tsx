import Link from "next/link";

// Shown when a request worked but there is nothing to list.
export default function EmptyState({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="panel p-8 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
      {action && (
        <Link href={action.href} className="btn btn-solid btn-pill mt-4">
          {action.label}
        </Link>
      )}
    </div>
  );
}
