export const DYSLEXIA_MODE_KEY = "ss-dyslexia-mode";

export function loadDyslexiaMode(): boolean {
  try {
    return localStorage.getItem(DYSLEXIA_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveDyslexiaMode(enabled: boolean): void {
  try {
    localStorage.setItem(DYSLEXIA_MODE_KEY, enabled ? "1" : "0");
  } catch {
    /* ignore quota */
  }
}

export function applyDyslexiaModeClass(enabled: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dyslexia-mode", enabled);
}
