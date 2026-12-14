import { OTP_CONFIG } from "@/config/auth";

export type OtpCheck = "ok" | "wrong" | "expired" | "locked";

/**
 * Pure rules for checking a code. When the SMS provider exists, the SERVER does this check
 * (never the browser): replace the `code === OTP_CONFIG.demoCode` line with a call to your verify API.
 */
export function checkOtp(code: string, sentAt: number, attempts: number, now: number): OtpCheck {
  if (attempts >= OTP_CONFIG.maxAttempts) return "locked";
  if (now - sentAt > OTP_CONFIG.ttlMs) return "expired";
  return code === OTP_CONFIG.demoCode ? "ok" : "wrong";
}

/** The message to show for a failed check. `attemptsLeft` is how many tries remain after this one. */
export function otpMessage(check: Exclude<OtpCheck, "ok">, attemptsLeft: number) {
  if (check === "expired") return "This code has expired. Request a new one.";
  if (check === "locked" || attemptsLeft <= 0) return "Too many wrong attempts. Request a new code.";
  return `That code isn’t right. ${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left.`;
}
