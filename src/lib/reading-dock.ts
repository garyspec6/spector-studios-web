export const READING_DOCK_KEY = "ss-reading-dock-collapsed";

export function loadReadingDockCollapsed(): boolean {
  try {
    return localStorage.getItem(READING_DOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveReadingDockCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(READING_DOCK_KEY, collapsed ? "1" : "0");
  } catch {
    /* ignore quota */
  }
}
