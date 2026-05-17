import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CakeConfig = {
  sponge: "vanilla" | "chocolate";
  size: number;
  filling: "white" | "dark";
  fillingFruit: string;
  tiers: 1 | 2 | 3;
  outerBase: "buttercream" | "white-ganache" | "dark-ganache";
  toppings: string[];
};

export type CartItem = {
  id: string;
  type: "donut" | "cake" | "bread";
  name: string;
  price: number;
  qty: number;
  image?: string;
  config?: CakeConfig;
};

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === item.id ? { ...i, qty: i.qty + (item.qty ?? 1) } : i
              ),
            };
          }
          return { items: [...s.items, { ...item, qty: item.qty ?? 1 }] };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items: qty <= 0
            ? s.items.filter((i) => i.id !== id)
            : s.items.map((i) => (i.id === id ? { ...i, qty } : i)),
        })),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
      count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    { name: "bakehers-cart" }
  )
);
