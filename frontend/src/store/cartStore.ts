/**
 * Zustand cart store — syncs with Django/Redis backend.
 * Flip animation state is stored here so CartDrawer can read it.
 */
import { create } from "zustand";
import { cartApi } from "@/lib/api";
import type { Cart, CartItem } from "@/types";

interface CartStore {
  cart: Cart;
  isOpen: boolean;
  isLoading: boolean;
  // Last-added item id — used by GSAP Flip "fly to cart" animation
  lastAddedId: string | null;

  fetchCart: () => Promise<void>;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  setLastAdded: (id: string | null) => void;
}

const emptyCart: Cart = { items: {}, total: "0.00" };

export const useCartStore = create<CartStore>((set) => ({
  cart: emptyCart,
  isOpen: false,
  isLoading: false,
  lastAddedId: null,

  fetchCart: async () => {
    try {
      const { data } = await cartApi.get();
      set({ cart: data });
    } catch {
      // silently fail — cart stays empty
    }
  },

  addItem: async (item) => {
    set({ isLoading: true, lastAddedId: item.product_id });
    try {
      const { data } = await cartApi.add({ ...item, quantity: item.quantity ?? 1 });
      set({ cart: data });
    } finally {
      set({ isLoading: false });
    }
  },

  updateItem: async (productId, quantity) => {
    const { data } = await cartApi.update(productId, quantity);
    set({ cart: data });
  },

  removeItem: async (productId) => {
    const { data } = await cartApi.remove(productId);
    set({ cart: data });
  },

  clearCart: async () => {
    await cartApi.clear();
    set({ cart: emptyCart });
  },

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  setLastAdded: (id) => set({ lastAddedId: id }),
}));

// Derived helpers
export const cartCount = (cart: Cart) =>
  Object.values(cart.items).reduce((sum, i) => sum + i.quantity, 0);
