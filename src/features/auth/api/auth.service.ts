// BROWSER service for the customer login. All calls use scope "none": a 401 here means "not logged in", never a redirect.
import { api } from "@/lib/api/client";
import { DEFAULT_COUNTRY_CODE } from "@/config/auth";
import { API_ROUTES } from "@/config/endpoints";
import type { VerifyOtpInput, VerifyOtpResult } from "../types/auth.types";

/** Mobile numbers go to the API in international form: the country code and the 10 digits. */
export const toApiMobile = (tenDigits: string) => `${DEFAULT_COUNTRY_CODE}${tenDigits}`;

export const requestOtp = (mobile10: string) =>
  api.post<unknown>(API_ROUTES.auth.requestOtp, { mobile: toApiMobile(mobile10) }, { scope: "none" });

export const verifyOtp = ({ mobile, code, fullName }: VerifyOtpInput) =>
  api.post<VerifyOtpResult>(
    API_ROUTES.auth.verifyOtp,
    { mobile: toApiMobile(mobile), code, ...(fullName?.trim() ? { fullName: fullName.trim() } : {}) },
    { scope: "none" },
  );

export const getMe = (signal?: AbortSignal) => api.get<unknown>(API_ROUTES.auth.me, { scope: "none", signal });

/** Ends the API login (clears the httpOnly cookies). Never throws: the visitor is logged out either way. */
export const apiLogout = () => api.post<unknown>(API_ROUTES.auth.logout, undefined, { scope: "none" }).catch(() => null);
