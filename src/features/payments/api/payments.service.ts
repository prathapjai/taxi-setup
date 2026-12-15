// BROWSER service for payments. Calls the GoCabxi API directly with the customer's token.
import { gocabxi } from "@/shared/api/gocabxi-client";
import { GOCABXI_API } from "@/shared/endpoints";
import type { VerifyPaymentInput } from "../types/payment.types";

/** Asks the API to create the Razorpay order for a booking. */
export const startPayment = (reference: string) => gocabxi.post<unknown>(GOCABXI_API.bookings.payments(reference));

/** Sends Razorpay's proof. Only the API's answer marks the booking paid. */
export const verifyPayment = (input: VerifyPaymentInput) => gocabxi.post<unknown>(GOCABXI_API.payments.verify, input);
