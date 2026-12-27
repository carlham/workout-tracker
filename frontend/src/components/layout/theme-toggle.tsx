"use client";

import { useSyncExternalStore } from "react";

export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "theme-change";
const order: Theme[] = ["system", "light", "dark"];
const labels: Record<Theme, string> = { system: "Auto", light: "Light", dark: "Dark" };

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.dataset.theme = theme;
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Cycles Auto (follow the system) → Light → Dark. The choice is remembered in localStorage. */
export function ThemeToggle() {
  // The server can't know the stored theme, so it renders "system"; the client value takes over after hydration
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system" as Theme);

  function next() {
    const following = order[(order.indexOf(theme) + 1) % order.length];
    try {
      if (following === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, following);
    } catch {
      // Storage can be unavailable (private mode); the theme then lasts until reload
    }
    applyTheme(following);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      onClick={next}
      aria-label={`Theme: ${labels[theme]}. Change theme`}
      title="Change theme"
      suppressHydrationWarning
      className="label border border-transparent px-2 py-1 hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      {labels[theme]}
    </button>
  );
}

/** Runs before first paint so a saved theme doesn't flash the wrong colours. */
export const themeInitScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
