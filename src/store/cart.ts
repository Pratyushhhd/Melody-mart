import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/lib/types";

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  syncWithCatalog: (products: Product[]) => void;
  itemCount: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) =>
        set((state) => {
          const stock = product.stock ?? 0;
          if (stock <= 0) return state;
          const requested = Math.min(
            Math.max(Math.floor(quantity) || 1, 1),
            stock
          );
          const existing = state.items.find((item) => item.id === product.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? {
                      ...item,
                      quantity: Math.min(item.quantity + requested, stock),
                    }
                  : item
              ),
            };
          }
          return { items: [...state.items, { ...product, quantity: requested }] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.id !== id) };
          }
          return {
            items: state.items.map((item) => {
              if (item.id !== id) return item;
              const stock = item.stock ?? 0;
              const clamped =
                stock > 0 ? Math.min(quantity, stock) : quantity;
              return { ...item, quantity: clamped };
            }),
          };
        }),
      clearCart: () => set({ items: [] }),
      syncWithCatalog: (products) =>
        set((state) => ({
          items: state.items
            .map((item) => {
              const current = products.find((product) => product.id === item.id);
              if (!current) return null;
              const stock = current.stock ?? 0;
              const quantity =
                stock > 0 ? Math.min(item.quantity, stock) : item.quantity;
              return { ...current, quantity };
            })
            .filter((item): item is CartItem => item !== null),
        })),
      itemCount: () =>
        get().items.reduce((count, item) => count + item.quantity, 0),
      total: () =>
        get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
    }),
    { name: "pmusic-cart" }
  )
);
