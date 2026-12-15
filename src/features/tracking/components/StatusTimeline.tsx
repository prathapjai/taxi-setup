import { Check } from "lucide-react";
import { trackingSteps } from "@/features/tracking/utils/tracking";
import { Icon } from "@/components/icons";

/** The spec's 7-step status chain. `current` = index of the active step (-1 = none yet). Used by Track and Trip details. */
export default function StatusTimeline({ current }: { current: number }) {
  const last = trackingSteps.length - 1;

  return (
    <section className="panel p-6" aria-labelledby="progress-heading">
      <h2 id="progress-heading" className="text-lg font-bold">
        Trip progress
      </h2>

      <ol className="mt-5">
        {trackingSteps.map((step, i) => {
          const done = i < current || current === last;
          const active = i === current && !done;

          return (
            <li key={step.id} className="relative flex gap-4 pb-6 last:pb-0" aria-current={active ? "step" : undefined}>
              {i < last && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${i < current ? "bg-brand-dark" : "bg-border"}`}
                />
              )}

              <span
                className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? "bg-brand-dark text-white"
                    : active
                      ? "bg-brand text-on-brand ring-4 ring-brand/30"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {done ? <Icon icon={Check} /> : i + 1}
              </span>

              <div className={done || active ? "" : "text-muted-foreground"}>
                <p className="font-semibold">
                  {step.title}
                  <span className="sr-only">{done ? " (done)" : active ? " (current step)" : " (upcoming)"}</span>
                </p>
                {(done || active) && <p className="text-sm text-muted-foreground">{step.text}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
