import { STORAGE_EVENTS, STORAGE_KEYS } from "@/config/storage";
import { useMemo, useSyncExternalStore } from "react";

export type Profile = { name: string; mobile: string; email: string };

const KEY = STORAGE_KEYS.profile;
const EVENT = STORAGE_EVENTS.profile;
const empty: Profile = { name: "", mobile: "", email: "" };

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}
const snapshot = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export function useProfile(): Profile {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    try { return { ...empty, ...(raw ? JSON.parse(raw) : {}) } as Profile; } catch { return empty; }
  }, [raw]);
}

/** Reads the saved profile outside React (for login code). */
export function readProfile(): Profile {
  try {
    return { ...empty, ...(JSON.parse(snapshot() ?? "{}")) } as Profile;
  } catch {
    return empty;
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}
