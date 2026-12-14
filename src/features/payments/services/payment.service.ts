// BROWSER service for payments.
import { apiClient } from "@/lib/api/client";
import { PAYMENTS_ENDPOINTS as E } from "../payments.endpoints";
import type { VerifyPaymentInput } from "../types/payment.types";

export const startPayment = (reference: string) => apiClient(E.start(reference), { method: "POST" });
export const verifyPayment = (input: VerifyPaymentInput) => apiClient(E.verify, { method: "POST", body: input });
