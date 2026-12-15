// components/common/Panel.tsx: the plain bordered white card used across the site (.panel in app/globals.css).
import type { ComponentProps, ElementType } from "react";
import { cn } from "@/shared/utils/cn";

type PanelProps<T extends ElementType> = { as?: T; className?: string } & Omit<ComponentProps<T>, "as" | "className">;

/** <Panel className="p-6">...</Panel>, or <Panel as="section"> / <Panel as="form" onSubmit={...}> */
export function Panel<T extends ElementType = "div">({ as, className, ...rest }: PanelProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cn("panel", className)} {...rest} />;
}
