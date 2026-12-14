import { OTP_CONFIG } from "@/config/auth";
import { PATTERNS } from "@/config/validation";
import { z } from "zod";

/** Step 1: the mobile number (10 digits, starting 6-9). */
export const mobileSchema = z.object({
  mobile: z.string().regex(PATTERNS.mobileIndia, "Enter a valid 10-digit mobile number."),
});
export type MobileValues = z.infer<typeof mobileSchema>;

/** Step 2: the code, and a name for new customers. */
export const codeSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_CONFIG.length}}$`), `Enter the ${OTP_CONFIG.length}-digit code.`),
  fullName: z.string().max(80, "Name is too long.").optional(),
});
export type CodeValues = z.infer<typeof codeSchema>;
