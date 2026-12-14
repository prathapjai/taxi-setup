import type { ReactNode } from "react";

export default function PageHeader({ title, note, action }: { title: string; note?: string; action?: ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{title}</h1>
        {action}
      </div>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}
