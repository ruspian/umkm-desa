"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate } from "animejs";
import { createOrder, getCartSnapshot } from "@/lib/action";
import { formatCurrency } from "@/lib/formatRupiah";
import { buildOrderMessage, buildWaLink } from "@/lib/wa";
import { useCart } from "@/store/cart";
import { CartItem, CartTokoOptions } from "@/types/cart";
import FulfillmentPicker, {
  EMPTY_RECEIVE,
  MIN_ADDRESS_LENGTH,
  type ReceiveState,
} from "@/components/FulfillmentPicker";
import { normalizeFulfillment, pickFulfillment } from "@/lib/fulfillment";
import { MessageCircle, Minus, Plus, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import AnimatedNumber from "@/components/motion/AnimatedNumber";

type KeranjangClientProps = {
  // data akun pembeli yang sedang login (null untuk tamu)
  account: { name: string; whatsapp: string } | null;
};

const subscribeNothing = () => () => {};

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

export default function KeranjangClient({ account }: KeranjangClientProps) {
  const { items, buyer, updateQuantity, removeItem, setBuyer, syncItems } =
    useCart();
  const [sendingToko, setSendingToko] = useState<string | null>(null);
  // cara terima yang dilayani tiap toko (dari server) dan pilihan pembeli
  const [tokoOptions, setTokoOptions] = useState<Record<string, CartTokoOptions>>({});
  const [receive, setReceive] = useState<Record<string, ReceiveState>>({});
  const [triedToko, setTriedToko] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // Isi keranjang tersimpan di browser, jadi baru dirender setelah di client
  const isClient = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

  // Pembeli yang login: isi nama dan WhatsApp dari akunnya (kalau belum diisi)
  useEffect(() => {
    if (!account) return;
    const { buyer: current } = useCart.getState();
    setBuyer({
      name: current.name || account.name,
      whatsapp: current.whatsapp || account.whatsapp,
    });
  }, [account, setBuyer]);

  // Samakan harga dan stok dengan data terbaru, buang produk yang sudah hilang
  useEffect(() => {
    const ids = useCart.getState().items.map((i) => i.id);
    if (ids.length === 0) return;

    getCartSnapshot(ids)
      .then((snapshot) => {
        const options: Record<string, CartTokoOptions> = {};
        for (const entry of snapshot) {
          options[entry.tokoId] = {
            fulfillment: normalizeFulfillment(entry.fulfillment),
            deliveryNote: entry.deliveryNote,
          };
        }
        setTokoOptions(options);

        const removed = syncItems(snapshot);
        if (removed.length > 0) {
          toast.info(
            `${removed.join(", ")} sudah tidak tersedia dan dikeluarkan dari keranjang.`,
          );
        }
      })
      .catch(() => {
        // gagal sinkron tidak menghalangi belanja; server tetap memeriksa saat checkout
      });
  }, [syncItems]);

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

  if (!isClient) return null;

  const handleCheckoutWA = async (tokoId: string, itemsToko: CartItem[]) => {
    if (!buyer.name.trim() || !buyer.whatsapp.trim()) {
      toast.error("Isi nama dan nomor WhatsApp kamu dulu.");
      document.getElementById("buyer-name")?.focus();
      return;
    }

    // Pilihan hanya diwajibkan kalau data toko sudah dimuat. Kalau belum, server
    // yang menolak dengan pesan yang jelas.
    const options = tokoOptions[tokoId];
    const state = receive[tokoId] ?? EMPTY_RECEIVE;
    const method = options ? pickFulfillment(options.fulfillment, state.method) : null;
    const address = state.address.trim();

    if (options && (!method || (method === "DELIVERY" && address.length < MIN_ADDRESS_LENGTH))) {
      setTriedToko(tokoId);
      toast.error(
        !method
          ? "Pilih cara terima barang dulu."
          : "Isi alamat pengantaran dengan lengkap.",
      );
      return;
    }

    setSendingToko(tokoId);
    toast.promise(
      async () => {
        // Server menghitung ulang nama, harga, stok, dan total.
        const res = await createOrder({
          tokoId,
          fulfillment: method ?? undefined,
          items: itemsToko.map((i) => ({
            id: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          buyer: { name: buyer.name, whatsapp: buyer.whatsapp },
        });

        if (!res.success || !res.data) throw new Error(res.message);

        const { items: orderItems, tokoWhatsapp, code, fulfillment } = res.data;

        // cara terima dari server (sudah dicek terhadap layanan toko)
        const message = buildOrderMessage(orderItems, code, {
          method: fulfillment,
          address,
        });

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

      <section data-reveal className="pop-card mb-6 rounded-3xl bg-card p-5 sm:p-6">
        <h2 className="font-display text-xl font-extrabold">Data pemesan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tidak perlu akun. Nomor WhatsApp dipakai penjual untuk menghubungimu.
          {!account && (
            <>
              {" "}
              Sudah punya akun?{" "}
              <Link href="/login" className="font-bold text-brand-700 underline">
                Masuk
              </Link>{" "}
              agar datamu terisi otomatis.
            </>
          )}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Nama
            <input
              id="buyer-name"
              type="text"
              autoComplete="name"
              maxLength={60}
              value={buyer.name}
              onChange={(e) => setBuyer({ name: e.target.value })}
              placeholder="Nama kamu"
              className="mt-1 h-11 w-full rounded-xl border-[1.5px] border-ink bg-background px-3 font-medium outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </label>
          <label className="block text-sm font-semibold">
            Nomor WhatsApp
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={buyer.whatsapp}
              onChange={(e) => setBuyer({ whatsapp: e.target.value })}
              placeholder="08123456789"
              className="mt-1 h-11 w-full rounded-xl border-[1.5px] border-ink bg-background px-3 font-medium outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </label>
        </div>
      </section>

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

              {tokoOptions[tokoId] && (
                <FulfillmentPicker
                  options={tokoOptions[tokoId]}
                  value={receive[tokoId] ?? EMPTY_RECEIVE}
                  onChange={(next) =>
                    setReceive((prev) => ({ ...prev, [tokoId]: next }))
                  }
                  showErrors={triedToko === tokoId}
                />
              )}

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
