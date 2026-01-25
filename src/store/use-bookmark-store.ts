import { getCachedState, setCachedState } from "@/lib/cache";
import { optimisticQueue } from "@/lib/optimistic-queue";
import { Product } from "@/types/product.type";
import { create } from "zustand";

const BOOKMARK_KEY = "bookmarks:v1";

interface BookmarkStore {
  bookmarksProducts: Product[];
  isHydrated: boolean;

  addBookmark: (product: Product) => void;
  removeBookmark: (productId: string) => void;
  toggleBookmark: (product: Product) => void;
  clearBookmarks: () => void;
  isBookmarked: (productId: string) => boolean;

  // Optimistic methods
  toggleBookmarkOptimistic: (product: Product) => void;

  // SSR hydration
  hydrateFromSSR: (count: number) => void;
  hydrate: (bookmarks: Product[]) => void;
}

export const useBookmarkStore = create<BookmarkStore>((set, get) => {
  // Initialize with empty array on server to ensure consistent hydration
  const initialBookmarks =
    typeof window !== "undefined"
      ? getCachedState<Product[]>(BOOKMARK_KEY, [])
      : [];

  // Sync cookie with localStorage on initialization (client side only)
  if (typeof window !== "undefined") {
    document.cookie = `bm_count=${initialBookmarks.length}; path=/; max-age=31536000`;
  }

  return {
    bookmarksProducts: initialBookmarks,
    isHydrated: typeof window === "undefined", // Hydrated on server, need to hydrate on client

    addBookmark: (product) => {
      set((state) => {
        if (state.bookmarksProducts.some((p) => p.id === product.id)) {
          return state;
        }
        const newBookmarks = [...state.bookmarksProducts, product];
        setCachedState(BOOKMARK_KEY, newBookmarks);
        // Update cookie count IMMEDIATELY
        document.cookie = `bm_count=${newBookmarks.length}; path=/; max-age=31536000`;
        return {
          bookmarksProducts: newBookmarks,
        };
      });
    },

    removeBookmark: (productId) => {
      set((state) => {
        const newBookmarks = state.bookmarksProducts.filter(
          (p) => p.id !== productId,
        );
        setCachedState(BOOKMARK_KEY, newBookmarks);
        // Update cookie count IMMEDIATELY
        document.cookie = `bm_count=${newBookmarks.length}; path=/; max-age=31536000`;
        return {
          bookmarksProducts: newBookmarks,
        };
      });
    },

    toggleBookmark: (product) => {
      const exists = get().isBookmarked(product.id);
      exists ? get().removeBookmark(product.id) : get().addBookmark(product);
      // Cookie is updated in add/remove
    },

    clearBookmarks: () => {
      set({ bookmarksProducts: [] });
    },

    isBookmarked: (productId) =>
      get().bookmarksProducts.some((p) => p.id === productId),

    toggleBookmarkOptimistic: (product) => {
      const prev = get().bookmarksProducts;
      const next = prev.some((p) => p.id === product.id)
        ? prev.filter((p) => p.id !== product.id)
        : [...prev, product];

      // Apply immediately
      set({ bookmarksProducts: next });
      setCachedState(BOOKMARK_KEY, next);

      // Update cookie count IMMEDIATELY
      document.cookie = `bm_count=${next.length}; path=/; max-age=31536000`;

      // Background sync
      optimisticQueue.enqueue({
        sync: async () => {
          // TODO: Implement server sync
          console.log("Sync bookmark toggle:", product.id);
        },
        rollback: () => {
          set({ bookmarksProducts: prev });
          setCachedState(BOOKMARK_KEY, prev);
          document.cookie = `bm_count=${prev.length}; path=/; max-age=31536000`;
        },
      });
    },

    hydrateFromSSR: (count: number) => {
      // This method can be used to sync the store with SSR data if needed
      // For now, since the store loads from localStorage synchronously, it's not necessary
    },
    hydrate: (bookmarks: Product[]) => {
      set({
        bookmarksProducts: bookmarks,
        isHydrated: true,
      });
    },
  };
});
