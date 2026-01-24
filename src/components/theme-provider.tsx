"use client";

import { getCachedState } from "@/lib/cache";
import { useThemeStore } from "@/store/use-theme-store";
import * as React from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((state) => state.theme);

  // Apply theme class immediately on mount to prevent flash
  React.useEffect(() => {
    const initialTheme = getCachedState("theme", "light") as "light" | "dark";
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
  }, []);

  // Update class when theme changes
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return <>{children}</>;
}
