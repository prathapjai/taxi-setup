/** Demo OTP: accepted for every number until an SMS provider is connected. */
export const DEMO_OTP = "123456";
export const MOBILE_PATTERN = /^[6-9]\d{9}$/;

export const OTP_LENGTH = 6;
export const RESEND_SECONDS = 30;
export const MAX_ATTEMPTS = 5;
export const OTP_TTL_MS = 5 * 60_000;

export type OtpCheck = "ok" | "wrong" | "expired" | "locked";

/**
 * Pure rules for checking a code. When the SMS provider exists, the SERVER does this check
 * (never the browser): replace the `code === DEMO_OTP` line with a call to your verify API.
 */
export function checkOtp(code: string, sentAt: number, attempts: number, now: number): OtpCheck {
  if (attempts >= MAX_ATTEMPTS) return "locked";
  if (now - sentAt > OTP_TTL_MS) return "expired";
  return code === DEMO_OTP ? "ok" : "wrong";
}

/** The message to show for a failed check. `attemptsLeft` is how many tries remain after this one. */
export function otpMessage(check: Exclude<OtpCheck, "ok">, attemptsLeft: number) {
  if (check === "expired") return "This code has expired. Request a new one.";
  if (check === "locked" || attemptsLeft <= 0) return "Too many wrong attempts. Request a new code.";
  return `That code isn’t right. ${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left.`;
}
