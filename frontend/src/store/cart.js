import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { id, menuItemId, name, category, price, imageUrl, quantity, maxQty }
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.menuItemId === item.menuItemId);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.menuItemId === item.menuItemId
                  ? { ...i, quantity: Math.min(i.quantity + (item.quantity || 1), i.maxQty) }
                  : i,
              ),
            };
          }
          return { items: [...s.items, { ...item, quantity: item.quantity || 1 }] };
        }),
      setQty: (menuItemId, quantity) =>
        set((s) => ({
          items: s.items
            .map((i) =>
              i.menuItemId === menuItemId
                ? { ...i, quantity: Math.max(0, Math.min(quantity, i.maxQty)) }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),
      remove: (menuItemId) =>
        set((s) => ({ items: s.items.filter((i) => i.menuItemId !== menuItemId) })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((s, i) => s + i.quantity, 0),
      subtotal: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
    }),
    { name: 'tiffin-cart' },
  ),
);
