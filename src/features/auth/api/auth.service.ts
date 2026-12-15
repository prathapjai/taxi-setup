// BROWSER service for the customer login. Calls the GoCabxi API directly (https://api.gocabxi.com/api/docs, "auth").
// The tokens from a login are kept in the browser (shared/auth/token-store.ts).
import { DEFAULT_COUNTRY_CODE } from "@/config/auth";
import { GOCABXI_API } from "@/shared/endpoints";
import { ApiError } from "@/shared/api/api-error";
import { gocabxi } from "@/shared/api/gocabxi-client";
import { endSession } from "@/shared/auth/end-session";
import { tokens } from "@/shared/auth/token-store";
import { pickTokens, readUser } from "@/shared/auth/tokens";
import type { VerifyOtpInput, VerifyOtpResult } from "../types/auth.types";

/** Mobile numbers go to the API in international form: the country code and the 10 digits. */
export const toApiMobile = (tenDigits: string) => `${DEFAULT_COUNTRY_CODE}${tenDigits}`;

/** POST /auth/otp/request: texts a code. 429 = asked too often (see retryAfter). */
export const requestOtp = (mobile10: string) =>
  gocabxi.post<unknown>(GOCABXI_API.auth.requestOtp, { mobile: toApiMobile(mobile10) }, { scope: "none" });

/** POST /auth/otp/verify: checks the code and signs the customer in. 401 = wrong or expired code. */
export async function verifyOtp({ mobile, code, fullName }: VerifyOtpInput): Promise<VerifyOtpResult> {
  const body = { mobile: toApiMobile(mobile), code, ...(fullName?.trim() ? { fullName: fullName.trim() } : {}) };
  const data = await gocabxi.post<unknown>(GOCABXI_API.auth.verifyOtp, body, { scope: "none" });

  const pair = pickTokens(data);
  if (!pair) throw new ApiError(502, "Signed in, but the answer could not be read. Please try again.");
  tokens.set("customer", pair);
  return { ok: true, user: readUser(data) };
}

/** GET /auth/me: the signed-in customer. A 401 here only means "not signed in", so it never redirects. */
export const getMe = (signal?: AbortSignal) => gocabxi.get<unknown>(GOCABXI_API.auth.me, { signal, redirectOn401: false });

/** POST /auth/logout, then forgets the tokens. Never throws. */
export const apiLogout = () => endSession("customer");
