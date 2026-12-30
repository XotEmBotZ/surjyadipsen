"use client";

import { Moon, Sun } from "lucide-react";
import { toggleSiteTheme, useSiteTheme } from "@/lib/site-theme";

export function ThemeToggle() {
  const isDark = useSiteTheme() === "dark";

  return (
    <button
      type="button"
      onClick={toggleSiteTheme}
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="border-primary bg-canvas text-primary hover:bg-primary hover:text-canvas focus-visible:outline-primary grid size-10 shrink-0 cursor-pointer place-items-center border-2 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Moon aria-hidden="true" className="size-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" />
    </button>
  );
}
