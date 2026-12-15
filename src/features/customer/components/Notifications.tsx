"use client";

import { BellRing, CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { useNotifications } from "../hooks/use-customer-dashboard";
import type { NotificationKind as Kind } from "../utils/notifications";
import { Icon, IconTile } from "@/components/icons";


const icon = { ok: CircleCheck, warn: CircleAlert, cancel: CircleX } as const;
const tile: Record<Kind, string> = {
  ok: "icon-tile-soft",
  warn: "bg-highlight/20 text-foreground",
  cancel: "bg-destructive/10 text-destructive",
};

/** Built from saved bookings (no server yet), newest first. */
export default function Notifications() {
  const items = useNotifications();

  if (items.length === 0)
    return (
      <div className="panel p-8 text-center text-sm text-muted-foreground">
        <Icon icon={BellRing} size="2xl" className="mx-auto mb-2 text-subtle" />You’re all caught up.
      </div>
    );

  return (
    <ul className="space-y-3">
      {items.map((n) => {
        const ItemIcon = icon[n.kind];
        return (
          <li key={n.id} className="panel flex gap-3 p-4">
            <IconTile icon={ItemIcon} tone="none" size="sm" iconSize="lg" className={tile[n.kind]} />
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{n.title}</p>
              <p className="text-body">{n.text}</p>
              <time className="text-xs text-muted-foreground" dateTime={new Date(n.at).toISOString()}>
                {new Date(n.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </time>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
