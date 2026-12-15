import { DEFAULT_AFTER_LOGIN, DEFAULT_COUNTRY_CODE, SAFE_REDIRECT_PREFIXES } from "@/config/auth";
import { STORAGE_EVENTS, STORAGE_KEYS } from "@/config/storage";
import { createLocalStore } from "@/shared/utils/local-store";
import { useMemo, useSyncExternalStore } from "react";
import { endSession } from "@/shared/auth/end-session";
import { getQueryClient } from "@/shared/api/query-client";
import { queryKeys } from "@/shared/api/query-keys";
import { countryCodes } from "@/config/addons";
import { readProfile, saveProfile } from "@/shared/auth/profile";

const store = createLocalStore(STORAGE_KEYS.session, STORAGE_EVENTS.session);
const PENDING = "__pending__"; // what the server (and first render) sees

function parse(raw: string | null): { mobile: string } | null {
  try { return raw ? (JSON.parse(raw) as { mobile: string }) : null; } catch { return null; }
}

/** `undefined` = still checking (first render), `null` = logged out, otherwise the session. */
export function useSession(): { mobile: string } | null | undefined {
  const raw = useSyncExternalStore(store.subscribe, store.read, () => PENDING);
  return useMemo(() => (raw === PENDING ? undefined : parse(raw)), [raw]);
}

/** Reads the session outside rendering (for login code). */
export const readSession = () => parse(store.read());

export function login(mobile: string) {
  store.write(JSON.stringify({ mobile }));
}

export function logout() {
  // Ends the real API login too: the API forgets the refresh token and this browser forgets both tokens.
  void endSession("customer");
  // Forget this customer's cached data, so the next person on a shared device never sees it.
  const qc = getQueryClient();
  qc.removeQueries({ queryKey: queryKeys.auth.all });
  qc.removeQueries({ queryKey: queryKeys.bookings.all });
  store.write(null);
}

/**
 * The ONE id for a customer: the mobile number.
 * Indian numbers are just the 10 digits ("9876543210"); others keep their code ("+971501234567").
 */
export function customerId(countryCode: string, mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  return countryCode === DEFAULT_COUNTRY_CODE ? digits : `${countryCode}${digits}`;
}

/** Reverse of customerId(), used to pre-fill the booking form for a logged-in customer. */
export function splitCustomerId(id: string) {
  if (!id.startsWith("+")) return { countryCode: DEFAULT_COUNTRY_CODE, mobile: id };
  const code = [...countryCodes].sort((a, b) => b.length - a.length).find((c) => id.startsWith(c));
  return code ? { countryCode: code, mobile: id.slice(code.length) } : { countryCode: DEFAULT_COUNTRY_CODE, mobile: id };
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
export const safeNext = (next: string | null) =>
  next && SAFE_REDIRECT_PREFIXES.some((p) => next === p || next.startsWith(`${p}/`) || next.startsWith(`${p}?`)) ? next : DEFAULT_AFTER_LOGIN;

/** The same for the admin panel. */
export const safeAdminNext = (next: string | null) => (next && /^\/admin(?:[/?]|$)/.test(next) ? next : "/admin");
