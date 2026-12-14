// Paths are relative to /api/ (our routes). Each one calls the GoCabxi API on the server.
export const AUTH_ENDPOINTS = {
  requestOtp: "auth/otp/request", // POST /api/v1/auth/otp/request
  verifyOtp: "auth/otp/verify", // POST /api/v1/auth/otp/verify (our route stores the login in httpOnly cookies)
  me: "auth/me", // GET  /api/v1/auth/me
  logout: "auth/logout", // POST /api/v1/auth/logout
} as const;
