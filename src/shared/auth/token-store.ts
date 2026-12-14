// shared/auth/token-store.ts: the GoCabxi API login tokens, kept in the browser.
//
// The browser calls https://api.gocabxi.com directly, so it holds the tokens itself:
//   - one pair per scope, so a customer login and an admin login never mix
//   - saved in localStorage (key in config/storage.ts), so a reload keeps you signed in
//
// localStorage can be read by any script on the page, so never add third-party scripts you do not trust.
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/config/storage";
import type { Tokens } from "./tokens";

export type AuthScope = "customer" | "admin";

type TokenState = {
  customer: Tokens | null;
  admin: Tokens | null;
  setTokens: (scope: AuthScope, tokens: Tokens) => void;
  clearTokens: (scope: AuthScope) => void;
};

export const useTokenStore = create<TokenState>()(
  persist(
    (set) => ({
      customer: null,
      admin: null,
      setTokens: (scope, tokens) => set({ [scope]: tokens }),
      clearTokens: (scope) => set({ [scope]: null }),
    }),
    {
      name: STORAGE_KEYS.tokens,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ customer: s.customer, admin: s.admin }),
    },
  ),
);

/** For code outside React (the HTTP client, logout). */
export const tokens = {
  get: (scope: AuthScope) => useTokenStore.getState()[scope],
  set: (scope: AuthScope, value: Tokens) => useTokenStore.getState().setTokens(scope, value),
  clear: (scope: AuthScope) => useTokenStore.getState().clearTokens(scope),
};

const subscribeHydration = (onChange: () => void) => useTokenStore.persist.onFinishHydration(onChange);
const isHydrated = () => useTokenStore.persist.hasHydrated();

/**
 * "checking" until the saved tokens have been read (and always on the server), then "in" or "out".
 * Pages that need a login wait for "checking" to end before deciding to redirect.
 */
export function useAuthStatus(scope: AuthScope): "checking" | "in" | "out" {
  const hydrated = useSyncExternalStore(subscribeHydration, isHydrated, () => false);
  const signedIn = useTokenStore((s) => Boolean(s[scope]));
  if (!hydrated) return "checking";
  return signedIn ? "in" : "out";
}
