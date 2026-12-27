"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "theme-change";

function stored(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  // Until the user picks a theme, keep following the system
  const onSystemChange = () => {
    if (!stored()) applyTheme(systemTheme());
    callback();
  };
  media.addEventListener("change", onSystemChange);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/** Switches between light and dark. The first visit follows the system; a choice is remembered in localStorage. */
export function ThemeToggle() {
  // The server doesn't know the theme, so it renders "light"; the real value is read after hydration
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const target: Theme = theme === "dark" ? "light" : "dark";

  function toggle() {
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Storage can be unavailable (private mode); the theme then lasts until reload
    }
    applyTheme(target);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${target} mode`}
      title={`Switch to ${target} mode`}
      suppressHydrationWarning
      className="label border border-transparent px-2 py-1 hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span suppressHydrationWarning>{theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}

/** Runs before first paint: applies the saved theme, or the system's, so nothing flashes the wrong colours. */
export const themeInitScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;
