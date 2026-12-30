"use client";

import { useSyncExternalStore } from "react";
import { SITE_THEME_STORAGE_KEY } from "@/lib/site-theme-config";

export type SiteTheme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getTheme(): SiteTheme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerTheme(): SiteTheme {
  return "light";
}

export function useSiteTheme() {
  return useSyncExternalStore(subscribe, getTheme, getServerTheme);
}

export function toggleSiteTheme() {
  const nextTheme = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.themePreference = nextTheme;
  document.documentElement.dataset.theme = nextTheme;
  try {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, nextTheme);
  } catch {
    // The theme still applies for this visit when storage is unavailable.
  }
}
