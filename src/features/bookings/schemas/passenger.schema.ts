import { z } from "zod";

// All three are optional: empty means "use my own name and mobile number".
export const passengerSchema = z.object({
  passengerName: z.string().trim().max(80, "Name is too long."),
  passengerMobile: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+\d{8,15}$/.test(v.replace(/\s/g, "")), "Mobile needs the country code, e.g. +919876543210."),
  passengerEmail: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address."),
  specialNotes: z.string().trim().max(300, "Keep this under 300 characters."),
});
export type PassengerValues = z.infer<typeof passengerSchema>;

/** Form values -> request body. Empty fields are left out. */
export function toBookingInput(quoteId: string, vehicleCategoryId: string, v: PassengerValues) {
  return {
    quoteId,
    vehicleCategoryId,
    ...(v.passengerName ? { passengerName: v.passengerName } : {}),
    ...(v.passengerMobile ? { passengerMobile: v.passengerMobile.replace(/\s/g, "") } : {}),
    ...(v.passengerEmail ? { passengerEmail: v.passengerEmail } : {}),
    ...(v.specialNotes ? { specialNotes: v.specialNotes } : {}),
  };
}
