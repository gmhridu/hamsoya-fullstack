"use client";

import { useBookmarkStore } from "@/store/use-bookmark-store";
import { useEffect, useState } from "react";

export const useBookmarkHydration = () => {
  const hydrated = useBookmarkStore((state) => state.isHydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted && hydrated;
};
