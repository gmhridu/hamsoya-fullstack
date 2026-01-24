import { getCachedState, setCachedState } from "@/lib/cache";
import { optimisticStore } from "@/lib/optimistic-store";
import { create } from "zustand";

interface ThemeStore {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  setThemeOptimistic: (theme: "light" | "dark") => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: getCachedState("theme", "light"),

  setTheme: (theme) => {
    // Class is handled by ThemeProvider
    if (typeof window !== "undefined") {
      document.cookie = `theme=${theme}; path=/; max-age=31536000`;
    }
    setCachedState("theme", theme);
    set({ theme });
  },

  setThemeOptimistic: (theme) => {
    const prev = get().theme;

    optimisticStore.optimisticUpdate({
      apply: () => {
        get().setTheme(theme);
      },
      rollback: () => {
        get().setTheme(prev);
      },
      sync: async () => {
        // Theme change is instant, no server sync needed
      },
    });
  },
}));
