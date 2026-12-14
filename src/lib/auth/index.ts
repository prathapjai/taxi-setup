import { useMemo, useSyncExternalStore } from "react";
import { apiClient } from "@/lib/api/client";
import { countryCodes } from "@/config/addons";
import { readProfile, saveProfile } from "@/lib/profile";

// OTP rules live in lib/otp.ts (re-exported here so older imports keep working).
export { DEMO_OTP, MOBILE_PATTERN } from "@/lib/otp";

const KEY = "gocabxi:session";
const EVENT = "gocabxi:session-changed";
const PENDING = "__pending__"; // what the server (and first render) sees

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}
const snapshot = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** `undefined` = still checking (first render), `null` = logged out, otherwise the session. */
export function useSession(): { mobile: string } | null | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot, () => PENDING);
  return useMemo(() => {
    if (raw === PENDING) return undefined;
    try { return raw ? (JSON.parse(raw) as { mobile: string }) : null; } catch { return null; }
  }, [raw]);
}

export function login(mobile: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ mobile })); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function logout() {
  // Ends the real API login too (clears the httpOnly cookies on the server).
  void apiClient("auth/logout", { method: "POST", scope: "none" }).catch(() => null);
  try { localStorage.removeItem(KEY); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The ONE id for a customer: the mobile number.
 * Indian numbers are just the 10 digits ("9876543210"); others keep their code ("+971501234567").
 */
export function customerId(countryCode: string, mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  return countryCode === "+91" ? digits : `${countryCode}${digits}`;
}

/** Reverse of customerId(), used to pre-fill the booking form for a logged-in customer. */
export function splitCustomerId(id: string) {
  if (!id.startsWith("+")) return { countryCode: "+91", mobile: id };
  const code = [...countryCodes].sort((a, b) => b.length - a.length).find((c) => id.startsWith(c));
  return code ? { countryCode: code, mobile: id.slice(code.length) } : { countryCode: "+91", mobile: id };
}

/**
 * After the OTP is verified (login page OR booking page): start the session.
 * A different number on a shared device starts with a blank profile, never the previous customer's name and email.
 * `isNew` = this customer still has to add their name.
 */
export function completeLogin(id: string) {
  const current = readProfile();
  const same = current.mobile === id;
  saveProfile(same ? current : { name: "", email: "", mobile: id });
  login(id);
  return { isNew: !(same && current.name) };
}

/** Only allow redirects back into our own signed-in pages. */
const NEXT_PREFIXES = ["/customer", "/book", "/pay"];
export const safeNext = (next: string | null) =>
  next && NEXT_PREFIXES.some((p) => next === p || next.startsWith(`${p}/`) || next.startsWith(`${p}?`)) ? next : "/customer";
