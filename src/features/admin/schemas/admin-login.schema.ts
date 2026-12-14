import { z } from "zod";

export const adminLoginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or mobile"),
  password: z.string().min(1, "Enter your password"),
});
export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
