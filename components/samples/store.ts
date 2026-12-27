// The sample box: the chosen stones' slugs, kept in this browser.
export const SAMPLE_BOX_MAX = 5;

const KEY = "sr-box";
const listeners = new Set<() => void>();
// Used when the browser does not allow storage (some private modes).
let unsaved: string | null = null;

export function readBox(): string {
  if (unsaved !== null) return unsaved;
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function writeBox(slugs: string[]) {
  const value = JSON.stringify(slugs);
  try {
    window.localStorage.setItem(KEY, value);
    unsaved = null;
  } catch {
    unsaved = value;
  }
  listeners.forEach((listener) => listener());
}

export function parseBox(value: string): string[] {
  try {
    const list: unknown = JSON.parse(value);
    return Array.isArray(list) ? list.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function subscribeToBox(listener: () => void) {
  listeners.add(listener);
  // The box can also change in another tab.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
