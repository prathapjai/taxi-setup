import { STORAGE_EVENTS, STORAGE_KEYS } from "@/config/storage";
import { createLocalStore } from "@/shared/utils/local-store";
import { useMemo, useSyncExternalStore } from "react";

export type Profile = { name: string; mobile: string; email: string };

const store = createLocalStore(STORAGE_KEYS.profile, STORAGE_EVENTS.profile);
const empty: Profile = { name: "", mobile: "", email: "" };

export function useProfile(): Profile {
  const raw = useSyncExternalStore(store.subscribe, store.read, () => null);
  return useMemo(() => {
    try { return { ...empty, ...(raw ? JSON.parse(raw) : {}) } as Profile; } catch { return empty; }
  }, [raw]);
}

/** Reads the saved profile outside React (for login code). */
export function readProfile(): Profile {
  try {
    return { ...empty, ...(JSON.parse(store.read() ?? "{}")) } as Profile;
  } catch {
    return empty;
  }
}

export function saveProfile(p: Profile) {
  store.write(JSON.stringify(p));
}
