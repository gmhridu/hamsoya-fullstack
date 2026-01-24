import { optimisticStore } from "@/lib/optimistic-store";
import { CartItem } from "@/types/cart.types";
import { Product } from "@/types/product.type";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  isHydrated: boolean;

  // Actions
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  // Migration methods
  migrateGuestCart: (authenticatedItems: CartItem[]) => void;
  clearGuestCart: () => void;

  // Computed Values
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getItemQuantity: (productId: string) => number;
  isInCart: (productId: string) => boolean;

  // Optimistic methods
  optimisticAddItem: (product: Product, quantity?: number) => void;
  optimisticRemoveItem: (productId: string) => void;
  optimisticUpdateItemQuantity: (productId: string, quantity: number) => void;

  // Internal hydration
  _setHydrated: (hydrated: boolean) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isHydrated: false,

      addItem: (product: Product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id,
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity }],
          };
        });

        // Update cookie count IMMEDIATELY
        if (typeof window !== "undefined") {
          const newTotalItems = get().getTotalItems();
          document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
        }
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
        // Update cookie count IMMEDIATELY
        if (typeof window !== "undefined") {
          const newTotalItems = get().getTotalItems();
          document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
        }
      },

      updateItemQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
        // Update cookie count IMMEDIATELY
        if (typeof window !== "undefined") {
          document.cookie = `cart_count=0; path=/; max-age=31536000`;
        }
      },

      openCart: () => {
        set({ isOpen: true });
      },

      closeCart: () => {
        set({ isOpen: false });
      },

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      migrateGuestCart: (authenticatedItems) => {
        set({ items: authenticatedItems });
        // Update cookie count IMMEDIATELY
        if (typeof window !== "undefined") {
          const newTotalItems = get().getTotalItems();
          document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
        }
      },

      clearGuestCart: () => {
        set({ items: [] });
        // Update cookie count IMMEDIATELY
        if (typeof window !== "undefined") {
          document.cookie = `cart_count=0; path=/; max-age=31536000`;
        }
      },

      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),

      getTotalPrice: () =>
        get().items.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0,
        ),

      getItemQuantity: (productId) =>
        get().items.find((item) => item.product.id === productId)?.quantity ||
        0,

      isInCart: (productId) =>
        get().items.some((item) => item.product.id === productId),

      // Optimistic methods with background sync
      optimisticAddItem: (product, quantity = 1) => {
        const existingItem = get().items.find(
          (item) => item.product.id === product.id,
        );
        const previousQuantity = existingItem?.quantity || 0;
        const prevTotalItems = get().getTotalItems();

        optimisticStore.optimisticUpdate({
          apply: () => {
            get().addItem(product, quantity);
            // Update cookie count IMMEDIATELY
            const newTotalItems = get().getTotalItems();
            document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
          },
          rollback: () => {
            if (existingItem) {
              get().updateItemQuantity(product.id, previousQuantity);
            } else {
              get().removeItem(product.id);
            }
            document.cookie = `cart_count=${prevTotalItems}; path=/; max-age=31536000`;
          },
          sync: async () => {
            // TODO: Implement server sync for cart
            console.log("Sync add item:", product.id, quantity);
          },
        });
      },

      optimisticRemoveItem: (productId) => {
        const item = get().items.find((item) => item.product.id === productId);
        if (!item) return;

        const prevTotalItems = get().getTotalItems();

        optimisticStore.optimisticUpdate({
          apply: () => {
            get().removeItem(productId);
            // Update cookie count IMMEDIATELY
            const newTotalItems = get().getTotalItems();
            document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
          },
          rollback: () => {
            get().addItem(item.product, item.quantity);
            document.cookie = `cart_count=${prevTotalItems}; path=/; max-age=31536000`;
          },
          sync: async () => {
            // TODO: Implement server sync
            console.log("Sync remove item:", productId);
          },
        });
      },

      optimisticUpdateItemQuantity: (productId, quantity) => {
        const item = get().items.find((item) => item.product.id === productId);
        if (!item) return;

        const previousQuantity = item.quantity;
        const prevTotalItems = get().getTotalItems();

        optimisticStore.optimisticUpdate({
          apply: () => {
            get().updateItemQuantity(productId, quantity);
            // Update cookie count IMMEDIATELY
            const newTotalItems = get().getTotalItems();
            document.cookie = `cart_count=${newTotalItems}; path=/; max-age=31536000`;
          },
          rollback: () => {
            get().updateItemQuantity(productId, previousQuantity);
            document.cookie = `cart_count=${prevTotalItems}; path=/; max-age=31536000`;
          },
          sync: async () => {
            // TODO: Implement server sync
            console.log("Sync update quantity:", productId, quantity);
          },
        });
      },

      _setHydrated: (hydrated) => {
        set({ isHydrated: hydrated });
      },
    }),
    {
      name: "hamsoya-cart-v2",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._setHydrated(true);
          // Sync cookie with localStorage on hydration
          if (typeof window !== "undefined") {
            const totalItems = state.items.reduce(
              (total, item) => total + item.quantity,
              0,
            );
            document.cookie = `cart_count=${totalItems}; path=/; max-age=31536000`;
          }
        }
      },

      // Ensure hydration happens immediately
      skipHydration: false,
    },
  ),
);

// Initialize cart store on module load for immediate hydration
// This ensures the store is ready before any component renders
if (typeof window !== "undefined") {
  // Force hydration on client-side immediately
  useCartStore.persist.rehydrate();

  // set hydration state immediately after rehydration
  const state = useCartStore.getState();

  if (!state.isHydrated) {
    state._setHydrated(true);
  }
}
