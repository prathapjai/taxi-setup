"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { RESEND_SECONDS } from "@/lib/otp";
import { isObj } from "@/lib/utils/pick";
import { requestOtp, verifyOtp } from "../services/auth.service";

export const useSendOtp = () => useMutation({ mutationFn: requestOtp });
export const useVerifyOtp = () => useMutation({ mutationFn: verifyOtp });

/** The name the API returned for the customer, if any (field names are tolerant). */
export function userName(user: unknown): string {
  if (!isObj(user)) return "";
  for (const k of ["fullName", "name", "displayName"]) if (typeof user[k] === "string" && user[k]) return user[k] as string;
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

  const start = (seconds: number = RESEND_SECONDS) => {
    const t = Date.now();
    setNow(t);
    setUntil(t + seconds * 1000);
  };
  const stop = () => setUntil(0);
  return { secondsLeft, start, stop };
}
