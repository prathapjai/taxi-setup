import { z } from "zod";
import { MOBILE_PATTERN, OTP_LENGTH } from "@/lib/otp";

/** Step 1: the mobile number (10 digits, starting 6-9). */
export const mobileSchema = z.object({
  mobile: z.string().regex(MOBILE_PATTERN, "Enter a valid 10-digit mobile number."),
});
export type MobileValues = z.infer<typeof mobileSchema>;

/** Step 2: the code, and a name for new customers. */
export const codeSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter the ${OTP_LENGTH}-digit code.`),
  fullName: z.string().max(80, "Name is too long.").optional(),
});
export type CodeValues = z.infer<typeof codeSchema>;
