"use client";

import { getCachedState } from "@/lib/cache";
import { useBookmarkStore } from "@/store/use-bookmark-store";
import { useEffect, useState } from "react";

const BOOKMARK_KEY = "bookmarks:v1";

export const useBookmarkHydration = () => {
  const hydrate = useBookmarkStore((state) => state.hydrate);
  const isHydrated = useBookmarkStore((state) => state.isHydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const initialBookmarks = getCachedState(BOOKMARK_KEY, []);
    hydrate(initialBookmarks);
  }, [hydrate]);

  return mounted && isHydrated;
};
