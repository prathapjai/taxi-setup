import { apiClient } from "@/lib/api/client";
import { AUTH_ENDPOINTS } from "../auth.endpoints";
import type { VerifyOtpInput, VerifyOtpResult } from "../types/auth.types";

/** Mobile numbers go to the API in international form: +91 and the 10 digits. */
export const toApiMobile = (tenDigits: string) => `+91${tenDigits}`;

export const requestOtp = (mobile10: string) =>
  apiClient(AUTH_ENDPOINTS.requestOtp, { method: "POST", scope: "none", body: { mobile: toApiMobile(mobile10) } });

export const verifyOtp = ({ mobile, code, fullName }: VerifyOtpInput) =>
  apiClient<VerifyOtpResult>(AUTH_ENDPOINTS.verifyOtp, {
    method: "POST",
    scope: "none",
    body: { mobile: toApiMobile(mobile), code, ...(fullName?.trim() ? { fullName: fullName.trim() } : {}) },
  });

/** 401 here only means "not logged in", so it must not redirect. */
export const getMe = (signal?: AbortSignal) => apiClient(AUTH_ENDPOINTS.me, { scope: "none", signal });

export const apiLogout = () => apiClient(AUTH_ENDPOINTS.logout, { method: "POST", scope: "none" }).catch(() => null);
