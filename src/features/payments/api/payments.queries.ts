import { mutationOptions } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import type { VerifyPaymentInput } from "../types/payment.types";
import { startPayment, verifyPayment } from "./payments.service";

export const paymentMutations = {
  start: () => mutationOptions({ mutationFn: (reference: string) => startPayment(reference) }),

  /** A verified payment changes the booking's status, so every booking view is refreshed. */
  verify: () =>
    mutationOptions({
      mutationFn: (input: VerifyPaymentInput) => verifyPayment(input),
      meta: { invalidates: [queryKeys.bookings.all] },
    }),
};
