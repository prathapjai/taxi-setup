import { z } from "zod";
import { PATTERNS } from "@/config/validation";

/** One message from the contact form. Shared by the form (browser) AND the /api/contact route (server). */
export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email")
    .refine((v) => PATTERNS.email.test(v) && v.length <= 150, "Please enter a valid email"),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(2000, "Message is too long (2000 characters max)"),
});

/** The public contact form adds a hidden honeypot field that real visitors never fill in. */
export const contactFormSchema = contactMessageSchema.extend({ website: z.string() });
export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** The customer support form: the same checks plus a topic and an optional booking. */
export const supportRequestSchema = contactMessageSchema.extend({ topic: z.string(), booking: z.string() });
export type SupportRequestValues = z.infer<typeof supportRequestSchema>;
