"use client";

import { useRef, useState } from "react";
import { animate } from "animejs";
import { createOrder } from "@/lib/action";
import { formatCurrency } from "@/lib/formatRupiah";
import { buildOrderMessage, buildWaLink } from "@/lib/wa";
import { useCart } from "@/store/cart";
import { CartItem } from "@/types/cart";
import { MessageCircle, Minus, Plus, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import AnimatedNumber from "@/components/motion/AnimatedNumber";

type KeranjangClientProps = {
  isLoggedIn: boolean;
};

const EmptyState = ({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: string;
  href: string;
  action: string;
}) => (
  <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
    <div
      data-reveal="pop"
      className="pop-card animate-wobble flex size-28 items-center justify-center rounded-3xl bg-brand-100 text-brand-700"
    >
      <ShoppingBag size={52} />
    </div>
    <h1 data-reveal className="mt-8 font-display text-4xl font-extrabold">
      {title}
    </h1>
    <p data-reveal className="mt-3 text-lg text-muted-foreground">
      {text}
    </p>
    <Link
      data-reveal
      href={href}
      className="pop-btn mt-8 inline-flex rounded-full bg-brand-500 px-7 py-3 font-bold text-ink-fixed"
    >
      {action}
    </Link>
  </main>
);

export default function KeranjangClient({ isLoggedIn }: KeranjangClientProps) {
  const { items, updateQuantity, removeItem } = useCart();
  const [sendingToko, setSendingToko] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // Kelompokkan barang berdasarkan toko (id, bukan nama, karena nama bisa kembar)
  const groupedItems = items.reduce(
    (acc, item) => {
      if (!acc[item.tokoId]) acc[item.tokoId] = [];
      acc[item.tokoId].push(item);
      return acc;
    },
    {} as Record<string, CartItem[]>,
  );

  // Baris mengecil dan memudar dulu, baru dihapus dari keranjang
  const handleRemove = (id: string) => {
    const row = rowRefs.current[id];
    if (!row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      removeItem(id);
      return;
    }
    animate(row, {
      opacity: 0,
      translateX: -40,
      duration: 260,
      ease: "inQuad",
      onComplete: () => removeItem(id),
    });
  };

  if (!isLoggedIn) {
    return (
      <EmptyState
        title="Masuk dulu, yuk"
        text="Keranjang hanya bisa dipakai setelah kamu masuk ke akunmu."
        href="/login"
        action="Masuk"
      />
    );
  }

  const handleCheckoutWA = async (tokoId: string, itemsToko: CartItem[]) => {
    setSendingToko(tokoId);
    toast.promise(
      async () => {
        // Server menghitung ulang nama, harga, stok, dan total.
        const res = await createOrder({
          tokoId,
          items: itemsToko.map((i) => ({ id: i.id, quantity: i.quantity })),
        });

        if (!res.success || !res.data) throw new Error(res.message);

        const { items: orderItems, tokoWhatsapp } = res.data;

        const message = buildOrderMessage(orderItems);

        // Hapus item dari keranjang setelah pesanan tersimpan
        itemsToko.forEach((item) => removeItem(item.id));

        const link = buildWaLink(tokoWhatsapp ?? "", message);

        // Popup bisa diblokir browser (terutama di HP) setelah proses async,
        // jadi kalau gagal dibuka kita pindahkan halaman ini.
        if (!window.open(link, "_blank")) {
          window.location.href = link;
        }

        return res;
      },
      {
        loading: "Memproses pesanan...",
        success: (res) => res.message,
        error: (err) => err.message,
        finally: () => setSendingToko(null),
      },
    );
  };

  if (items.length === 0) {
    return (
      <EmptyState
        title="Keranjangmu masih kosong"
        text="Pilih produk dari toko favoritmu, nanti muncul di sini."
        href="/produk"
        action="Lihat produk"
      />
    );
  }

  const totalQty = items.reduce((n, i) => n + i.quantity, 0);
  const tokoCount = Object.keys(groupedItems).length;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <div data-reveal className="mb-8">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
          Keranjang
        </h1>
        <p className="mt-2 font-medium text-muted-foreground">
          {totalQty} produk dari {tokoCount} toko. Tiap toko dipesan terpisah
          lewat WhatsApp.
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedItems).map(([tokoId, products]) => {
          const subtotal = products.reduce(
            (sum, i) => sum + i.price * i.quantity,
            0,
          );
          const sending = sendingToko === tokoId;

          return (
            <section
              key={tokoId}
              data-reveal
              className="pop-card overflow-hidden rounded-3xl bg-card"
            >
              <header className="flex items-center gap-3 border-b-[1.5px] border-ink bg-brand-100 px-5 py-4">
                <span className="flex size-10 items-center justify-center rounded-xl border-[1.5px] border-ink bg-brand-500 font-display text-lg font-extrabold text-ink-fixed">
                  {products[0].tokoName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-extrabold">
                    {products[0].tokoName}
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {products.length} produk
                  </p>
                </div>
              </header>

              <ul className="divide-y divide-ink/10 px-5">
                {products.map((item) => (
                  <li
                    key={item.id}
                    ref={(el) => {
                      rowRefs.current[item.id] = el;
                    }}
                    className="flex gap-4 py-5"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-crust sm:size-28">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="line-clamp-2 font-sans text-base font-bold leading-snug">
                            {item.name}
                          </h2>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.name}`}
                          onClick={() => handleRemove(item.id)}
                          className="-mt-1 -mr-1 rounded-full p-2 text-muted-foreground transition-colors hover:bg-cabai-100 hover:text-cabai-600"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
                        <div className="flex items-center rounded-full border-[1.5px] border-ink bg-background">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            onClick={() => updateQuantity(item.id, "minus")}
                            disabled={item.quantity <= 1}
                            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-brand-100 disabled:opacity-30"
                          >
                            <Minus size={16} />
                          </button>
                          <span
                            key={item.quantity}
                            className="animate-bump w-8 text-center font-bold"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            onClick={() => updateQuantity(item.id, "plus")}
                            disabled={item.quantity >= item.stock}
                            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-brand-100 disabled:opacity-30"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="text-right">
                          {item.quantity >= item.stock && (
                            <p className="text-xs font-semibold text-cabai-600">
                              Stok maksimal
                            </p>
                          )}
                          <AnimatedNumber
                            value={item.price * item.quantity}
                            format={(n) => formatCurrency(Math.round(n))}
                            className="font-display text-base font-extrabold sm:text-lg"
                          />
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <footer className="flex flex-col gap-4 border-t-[1.5px] border-ink bg-crust px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Total dari toko ini
                  </p>
                  <AnimatedNumber
                    value={subtotal}
                    format={(n) => formatCurrency(Math.round(n))}
                    className="font-display text-2xl font-extrabold"
                  />
                </div>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => handleCheckoutWA(tokoId, products)}
                  className="pop-btn inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-ink-fixed disabled:opacity-60"
                >
                  <MessageCircle size={18} />
                  {sending ? "Memproses..." : "Pesan lewat WhatsApp"}
                </button>
              </footer>
            </section>
          );
        })}
      </div>
    </main>
  );
}
