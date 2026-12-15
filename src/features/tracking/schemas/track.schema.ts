import { z } from "zod";
import { PATTERNS } from "@/config/validation";
import { DEMO_REFERENCE, normalizeReference } from "@/features/trips/utils/bookings";

/** The Track ride box: any spacing or case is accepted, then it must look like a booking reference. */
export const trackSchema = z.object({
  reference: z
    .string()
    .transform(normalizeReference)
    .pipe(
      z
        .string()
        .min(1, "Enter your booking reference.")
        .regex(PATTERNS.trackReference, `That doesn't look like a booking reference. It looks like ${DEMO_REFERENCE}.`),
    ),
});
export type TrackInput = z.input<typeof trackSchema>;
export type TrackValues = z.output<typeof trackSchema>;
