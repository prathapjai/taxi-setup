// config/storage.ts: names used in the browser's localStorage, and the events that announce a change.
// Renaming a key makes browsers forget what was saved under the old name.

export const STORAGE_KEYS = {
  session: "gocabxi:session",
  profile: "gocabxi:profile",
  bookings: "gocabxi:bookings",
  /** Login tokens from the GoCabxi API (customer and admin). */
  tokens: "gocabxi:tokens",
} as const;

export const STORAGE_EVENTS = {
  session: "gocabxi:session-changed",
  profile: "gocabxi:profile-changed",
  bookings: "gocabxi:bookings-changed",
} as const;

/** Demo mode keeps at most this many bookings in the browser. */
export const MAX_SAVED_BOOKINGS = 20;
