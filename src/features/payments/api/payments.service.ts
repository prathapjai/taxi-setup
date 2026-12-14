// BROWSER service for payments.
import { api } from "@/shared/api/client";
import { API_ROUTES } from "@/shared/endpoints";
import type { VerifyPaymentInput } from "../types/payment.types";

const E = API_ROUTES.payments;

/** Asks the API to create the Razorpay order for a booking. */
export const startPayment = (reference: string) => api.post<unknown>(E.start(reference));

/** Sends Razorpay's proof. Only the API's answer marks the booking paid. */
export const verifyPayment = (input: VerifyPaymentInput) => api.post<unknown>(E.verify, input);
