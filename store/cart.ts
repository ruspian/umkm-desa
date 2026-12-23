import { CartStore } from "@/types/cart";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      buyer: { name: "", whatsapp: "" },
      addItem: (newItem) => {
        const existing = get().items.find((i) => i.id === newItem.id);
        const stock = Math.max(0, newItem.stock);

        if (existing && existing.quantity >= stock) return "max";

        set((state) => ({
          items: existing
            ? state.items.map((i) =>
                i.id === newItem.id
                  ? { ...i, quantity: i.quantity + 1, stock }
                  : i,
              )
            : [...state.items, { ...newItem, quantity: 1 }],
        }));
        return "added";
      },
      updateQuantity: (id, type) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const newQty =
              type === "plus" ? item.quantity + 1 : item.quantity - 1;
            // minimal 1, maksimal sebanyak stok
            return {
              ...item,
              quantity: Math.min(Math.max(1, newQty), Math.max(1, item.stock)),
            };
          }),
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),
      clearCart: () => set({ items: [] }),
      setBuyer: (buyer) => set((state) => ({ buyer: { ...state.buyer, ...buyer } })),
      syncItems: (snapshot) => {
        const byId = new Map(snapshot.map((s) => [s.id, s]));
        const removed: string[] = [];
        const next = [];

        for (const item of get().items) {
          const fresh = byId.get(item.id);

          // produk hilang, tidak lagi tampil, atau stoknya habis
          if (!fresh || fresh.stock <= 0) {
            removed.push(item.name);
            continue;
          }

          next.push({
            ...item,
            price: fresh.price,
            stock: fresh.stock,
            quantity: Math.min(item.quantity, fresh.stock),
          });
        }

        set({ items: next });
        return removed;
      },
    }),
    { name: "cart-storage" },
  ),
);
