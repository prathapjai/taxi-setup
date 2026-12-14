"use client";

import { useMutation } from "@tanstack/react-query";
import { paymentMutations } from "../api/payments.queries";

export const useStartPayment = () => useMutation(paymentMutations.start());
export const useVerifyPayment = () => useMutation(paymentMutations.verify());
