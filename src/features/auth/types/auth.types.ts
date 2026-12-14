export type VerifyOtpInput = { mobile: string; code: string; fullName?: string };
/** The API's `user` object. Its field names are not documented, so it stays `unknown` and is read with userName(). */
export type VerifyOtpResult = { ok: boolean; user: unknown };
