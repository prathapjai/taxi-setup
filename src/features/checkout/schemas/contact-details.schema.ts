import { z } from "zod";
import { LIMITS, PATTERNS } from "@/config/validation";
import { isValidMobile } from "../utils/booking";

export type ContactDetailsOptions = {
  needsDrop: boolean;
  /** The optional boxes are only checked while they are open. */
  showAlt: boolean;
  showGst: boolean;
  /** The chosen car's seats: passengers can't exceed it. */
  maxPassengers: number;
};

const email = (message: string) => z.string().trim().refine((v) => v === "" || PATTERNS.email.test(v), message);

/** The checkout contact & pickup details. Some rules depend on the trip and the screen, so it is built per render. */
export function contactDetailsSchema(opts: ContactDetailsOptions) {
  return z
    .object({
      name: z.string().trim().min(2, "Enter your full name"),
      countryCode: z.string(),
      mobile: z.string(),
      email: z.string().trim().min(1, "Enter your email").pipe(email("Enter a valid email")),
      altEmail: opts.showAlt ? email("Enter a valid email") : z.string(),
      gst: opts.showGst
        ? z.string().trim().refine((v) => v === "" || PATTERNS.gstin.test(v.toUpperCase()), "Enter a valid 15-character GSTIN")
        : z.string(),
      pickup: z.string().trim().min(1, "Enter pickup location"),
      drop: opts.needsDrop ? z.string().trim().min(1, "Enter drop location") : z.string(),
      passengers: z
        .string()
        .refine((v) => {
          const n = Number(v);
          return Number.isInteger(n) && n >= 1 && n <= opts.maxPassengers;
        }, `Choose 1 to ${opts.maxPassengers} passengers`),
      instructions: z.string().max(LIMITS.instructionsMax, `Keep instructions under ${LIMITS.instructionsMax} characters`),
    })
    .superRefine((v, ctx) => {
      // The mobile rule needs the country code too.
      const mobile = v.mobile.replace(/\s/g, "");
      const message = !mobile
        ? "Enter your mobile number"
        : !isValidMobile(v.countryCode, mobile)
          ? "Enter a valid mobile number"
          : ""; // the OTP check is in useCheckout's submit: it is screen state, not a field rule
      if (message) ctx.addIssue({ code: "custom", path: ["mobile"], message });
    });
}

export type ContactDetails = z.infer<ReturnType<typeof contactDetailsSchema>>;
