"use client";

import { useEffect, useState } from "react";
import { OTP_CONFIG } from "@/config/auth";
import { checkOtp, otpMessage, type OtpCheck } from "@/features/checkout/utils/otp";

type Sent = { id: string; at: number; attempts: number };

/**
 * OTP state for ONE number (`identity`). Used by the login page and the booking page.
 * Editing the number makes `sent` and `verified` false again, so a code can never be reused for another number.
 */
export function useOtp(identity: string) {
  const [sentFor, setSentFor] = useState<Sent | null>(null);
  const [verifiedFor, setVerifiedFor] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  const current = sentFor && sentFor.id === identity ? sentFor : null;
  const secondsLeft = current && now > 0 ? Math.max(0, Math.ceil((current.at + OTP_CONFIG.resendSeconds * 1000 - now) / 1000)) : 0;
  const waiting = secondsLeft > 0;

  // Tick once a second, only while the "Resend" countdown is running.
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [waiting]);

  /** TODO: call your SMS provider here. In demo mode nothing is sent. */
  const send = () => {
    const t = Date.now();
    setSentFor({ id: identity, at: t, attempts: 0 });
    setNow(t);
  };

  const verify = (code: string): { check: OtpCheck; attemptsLeft: number } => {
    if (!current) return { check: "expired", attemptsLeft: 0 };
    const check = checkOtp(code, current.at, current.attempts, Date.now());
    let attempts = current.attempts;
    if (check === "ok") setVerifiedFor(identity);
    else if (check === "wrong") {
      attempts += 1;
      setSentFor({ ...current, attempts });
    }
    return { check, attemptsLeft: Math.max(0, OTP_CONFIG.maxAttempts - attempts) };
  };

  const reset = () => setSentFor(null);

  return { sent: current !== null, verified: verifiedFor === identity, secondsLeft, send, verify, reset };
}

/**
 * The code box under the mobile field: what was typed, its error, and verify / (re)send.
 * `onVerified` runs once the code is right.
 */
export function useOtpEntry(otp: ReturnType<typeof useOtp>, onVerified: () => void) {
  const [code, setCodeState] = useState("");
  const [error, setError] = useState("");

  /** Keeps digits only. */
  const setCode = (value: string) => {
    setCodeState(value.replace(/\D/g, ""));
    setError("");
  };

  const send = () => {
    setCodeState("");
    setError("");
    otp.send();
  };

  const submit = () => {
    if (code.length !== OTP_CONFIG.length) return setError(`Enter the ${OTP_CONFIG.length}-digit code.`);
    const { check, attemptsLeft } = otp.verify(code);
    if (check === "ok") {
      setError("");
      setCodeState("");
      onVerified();
      return;
    }
    setError(otpMessage(check, attemptsLeft));
  };

  return { code, setCode, error, send, submit };
}
