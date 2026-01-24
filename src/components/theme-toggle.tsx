"use client";

import { useThemeStore } from "@/store/use-theme-store";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { theme, setThemeOptimistic } = useThemeStore();

  // Always render from cache - no hydration delay
  const activeTheme = theme;

  return (
    <div
      className="relative flex h-9 w-22 rounded-full border bg-muted/50"
      suppressHydrationWarning
    >
      {/* Active pill */}
      <motion.div
        className="absolute inset-y-1 left-1 w-10 rounded-full bg-background shadow-sm"
        animate={{ x: activeTheme === "dark" ? 40 : 0 }}
        initial={false}
        transition={{
          type: "spring",
          stiffness: 280,
          damping: 24,
          mass: 0.6,
        }}
        suppressHydrationWarning
      />

      {/* Light */}
      <button
        onClick={() => setThemeOptimistic("light")}
        className="relative z-10 flex h-full w-1/2 items-center justify-center cursor-pointer"
        aria-label="Switch to light mode"
      >
        <Sun
          className={`h-4 w-4 transition-colors ${
            activeTheme === "light"
              ? "text-foreground"
              : "text-muted-foreground"
          }`}
          suppressHydrationWarning
        />
      </button>

      {/* Dark */}
      <button
        onClick={() => setThemeOptimistic("dark")}
        className="relative z-10 flex h-full w-1/2 items-center justify-center cursor-pointer"
        aria-label="Switch to dark mode"
      >
        <Moon
          className={`h-4 w-4 transition-colors ${
            activeTheme === "dark" ? "text-foreground" : "text-muted-foreground"
          }`}
          suppressHydrationWarning
        />
      </button>
    </div>
  );
}
