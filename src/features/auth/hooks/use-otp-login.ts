"use client";

import { OTP_CONFIG } from "@/config/auth";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { customerId, splitCustomerId } from "@/shared/auth";
import { isObj, str } from "@/shared/utils/pick";
import { authMutations } from "../api/auth.queries";

export const useSendOtp = () => useMutation(authMutations.sendOtp());
export const useVerifyOtp = () => useMutation(authMutations.verifyOtp());

/** The name the API returned for the customer, if any (field names are tolerant). */
export function userName(user: unknown): string {
  if (!isObj(user)) return "";
  for (const k of ["fullName", "name", "displayName"]) if (typeof user[k] === "string" && user[k]) return user[k] as string;
  return "";
}

/** The customer's id (see customerId) from GET /auth/me, or "" (field names are tolerant). */
export function userCustomerId(me: unknown): string {
  for (const o of [me, isObj(me) ? me.user : null, isObj(me) ? me.data : null]) {
    if (!isObj(o)) continue;
    const mobile = str(o.mobile) ?? str(o.mobileNumber) ?? str(o.phone);
    if (!mobile) continue;
    const { countryCode, mobile: digits } = splitCustomerId(mobile);
    return customerId(countryCode, digits);
  }
  return "";
}

/** "Resend code in 24s" countdown. start(30) begins it. */
export function useResendTimer() {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(0);
  const secondsLeft = until && now ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const start = (seconds: number = OTP_CONFIG.resendSeconds) => {
    const t = Date.now();
    setNow(t);
    setUntil(t + seconds * 1000);
  };
  const stop = () => setUntil(0);
  return { secondsLeft, start, stop };
}
