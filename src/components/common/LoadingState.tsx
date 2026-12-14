// Shown while a request is running (guideline: every data screen needs a loading state).
import { cn } from "@/shared/utils/cn";

/** A grey pulsing card. `height` is a Tailwind height class, e.g. "h-64". */
export default function LoadingState({ height = "h-40", className }: { height?: string; className?: string }) {
  return <div className={cn("panel animate-pulse", height, className)} aria-busy="true" aria-label="Loading" />;
}
