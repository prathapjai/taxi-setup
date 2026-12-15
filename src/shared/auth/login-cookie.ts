// shared/auth/login-cookie.ts: keeps the "signed in" marker cookies in step with the login saved in this browser.
//
// The login lives in localStorage, which the server cannot read. These cookies (value "1", never a token)
// tell src/proxy.ts whether to show a private page or the login page.
// Nothing else needs to set them: every sign-in, sign-out and expired login goes through the two stores below.
import { SIGNED_IN_COOKIES, SIGNED_IN_MAX_AGE } from "@/config/auth";
import { STORAGE_EVENTS, STORAGE_KEYS } from "@/config/storage";
import { createLocalStore } from "@/shared/utils/local-store";
import { tokens, useTokenStore, type AuthScope } from "./token-store";

const session = createLocalStore(STORAGE_KEYS.session, STORAGE_EVENTS.session);

/** A customer who verified their number at checkout has a session but no API tokens; both count. */
const isSignedIn = (scope: AuthScope) =>
  Boolean(tokens.get(scope)) || (scope === "customer" && Boolean(session.read()));

function writeCookie(scope: AuthScope) {
  const signedIn = isSignedIn(scope);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SIGNED_IN_COOKIES[scope]}=${signedIn ? "1" : ""}; Path=/; Max-Age=${signedIn ? SIGNED_IN_MAX_AGE : 0}; SameSite=Lax${secure}`;
}

export function syncLoginCookies() {
  writeCookie("customer");
  writeCookie("admin");
}

/** Syncs now and after every login change in this tab. Other tabs write their own changes. Returns a stop function. */
export function watchLoginCookies() {
  syncLoginCookies();
  const stopTokens = useTokenStore.subscribe(syncLoginCookies);
  window.addEventListener(STORAGE_EVENTS.session, syncLoginCookies);
  return () => {
    stopTokens();
    window.removeEventListener(STORAGE_EVENTS.session, syncLoginCookies);
  };
}

/** True when this browser is signed in and the cookie could be saved (false when cookies are blocked). */
export function restoreLoginCookie(scope: AuthScope): boolean {
  syncLoginCookies();
  return isSignedIn(scope) && document.cookie.split("; ").includes(`${SIGNED_IN_COOKIES[scope]}=1`);
}
