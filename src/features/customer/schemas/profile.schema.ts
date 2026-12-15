import { z } from "zod";
import { PATTERNS } from "@/config/validation";

/** The customer's profile: a full name, and an email that may be left empty. */
export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || PATTERNS.email.test(v), "Enter a valid email"),
});
export type ProfileValues = z.infer<typeof profileSchema>;
