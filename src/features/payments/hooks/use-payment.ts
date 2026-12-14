"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingKeys } from "@/features/bookings/hooks/use-bookings";
import { startPayment, verifyPayment } from "../services/payment.service";
import type { VerifyPaymentInput } from "../types/payment.types";

export const useStartPayment = () => useMutation({ mutationFn: (reference: string) => startPayment(reference) });

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VerifyPaymentInput) => verifyPayment(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}
