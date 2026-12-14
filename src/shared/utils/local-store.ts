// shared/utils/local-store.ts: one value saved in localStorage that React screens can follow.
//
// Every open page updates when the value changes: in this tab through `event`, in other tabs through
// the browser's "storage" event. Use with useSyncExternalStore(store.subscribe, store.read, () => fallback).
// Storage can be blocked (e.g. private mode): reads then return null and writes do nothing.

export function createLocalStore(key: string, event: string) {
  const notify = () => window.dispatchEvent(new Event(event));

  return {
    subscribe(onChange: () => void) {
      window.addEventListener("storage", onChange);
      window.addEventListener(event, onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(event, onChange);
      };
    },

    /** The saved text, or null. */
    read(): string | null {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },

    /** Saves the text (null removes it) and tells open pages to refresh. */
    write(value: string | null) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {
        /* storage blocked: nothing is saved */
      }
      notify();
    },
  };
}
