"use client";

import { useCart } from "@/store/cart";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

const CartBadge = () => {
  const items = useCart((state) => state.items);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true, // Hasil saat di Browser
    () => false, // Hasil saat di Server (SSR)
  );

  // Hitung total items Hanya jika di client, kalau di server 0
  const totalItems = isClient
    ? items.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

  return (
    <Link
      href="/keranjang"
      aria-label={`Keranjang, ${totalItems} produk`}
      className="relative rounded-2xl p-3 transition-colors hover:bg-brand-50 hover:text-brand-600"
    >
      <ShoppingCart className="h-4 w-4 md:h-5 md:w-5" />
      {totalItems > 0 && (
        <span
          key={totalItems}
          className="animate-bump absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border-[1.5px] border-ink bg-brand-500 px-1 text-[10px] font-bold text-ink-fixed"
        >
          {totalItems > 9 ? "9+" : totalItems}
        </span>
      )}
    </Link>
  );
};

export default CartBadge;
