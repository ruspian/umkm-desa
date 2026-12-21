"use client";

import { createOrder } from "@/lib/action";
import { formatCurrency } from "@/lib/formatRupiah";
import { useSite } from "@/providers/siteProvider";
import { buildWaLink } from "@/lib/wa";
import { useCart } from "@/store/cart";
import { CartItem } from "@/types/cart";
import {
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

type KeranjangClientProps = {
  isLoggedIn: boolean;
};

export default function KeranjangClient({ isLoggedIn }: KeranjangClientProps) {
  const { siteName } = useSite();
  const { items, updateQuantity, removeItem } = useCart();

  // Kelompokkan barang berdasarkan toko (id, bukan nama, karena nama bisa kembar)
  const groupedItems = items.reduce(
    (acc, item) => {
      if (!acc[item.tokoId]) acc[item.tokoId] = [];
      acc[item.tokoId].push(item);
      return acc;
    },
    {} as Record<string, CartItem[]>,
  );

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <ShoppingCart className="w-12 h-12 mb-4 text-gray-500" />
        <h1 className="text-3xl font-bold mb-2">Oops!</h1>
        <p className="text-gray-600 mb-4">
          Anda belum login, Silakan login terlebih dahulu untuk melihat
          keranjang.
        </p>

        <p>
          Login?{" "}
          <Link
            href="/login"
            className="py-2  text-orange-500 hover:underline rounded-md transition-colors duration-300"
          >
            Klik Disini
          </Link>
        </p>
      </div>
    );
  }

  const handleCheckoutWA = async (tokoId: string, itemsToko: CartItem[]) => {
    toast.promise(
      async () => {
        // Server menghitung ulang nama, harga, stok, dan total.
        const res = await createOrder({
          tokoId,
          items: itemsToko.map((i) => ({ id: i.id, quantity: i.quantity })),
        });

        if (!res.success || !res.data) throw new Error(res.message);

        const { items: orderItems, totalPrice, tokoName, tokoWhatsapp } =
          res.data;

        let message = `Halo *${tokoName}*, saya ingin memesan dari ${siteName}:\n\n`;
        orderItems.forEach((item, index) => {
          message += `${index + 1}. *${item.name}* (${item.quantity}x)\n`;
        });
        message += `\n*Total Pesanan: ${formatCurrency(totalPrice)}*\n\nApakah stok tersedia?`;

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
      },
    );
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-10">
        <div className="bg-gray-100 p-8 rounded-[3rem] text-gray-400 mb-6">
          <ShoppingBag size={64} />
        </div>
        <h2 className="text-2xl font-black italic">Keranjangmu Kosong</h2>
        <p className="text-gray-500 font-medium mt-2">
          Yuk, cari produk UMKM terbaik di desa!
        </p>
        <Link
          href="/"
          className="mt-8 px-8 py-4 bg-orange-600 text-white rounded-2xl font-black shadow-lg hover:bg-orange-700 transition-all"
        >
          Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-black italic tracking-tighter mb-10">
        Keranjang <span className="text-orange-600">Belanja</span>
      </h1>

      <div className="space-y-12">
        {Object.entries(groupedItems).map(([tokoId, products]) => (
          <div
            key={tokoId}
            className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm"
          >
            <div className="flex items-center justify-between mb-8 border-b border-gray-50 dark:border-gray-800 pb-5">
              <div>
                <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest">
                  Penjual
                </p>
                <h3 className="text-xl font-black">{products[0].tokoName}</h3>
              </div>
              <button
                onClick={() => handleCheckoutWA(tokoId, products)}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-3 rounded-2xl font-black text-sm transition-all"
              >
                <MessageCircle size={18} /> Checkout via WA
              </button>
            </div>

            <div className="space-y-6">
              {products.map((item) => (
                <div key={item.id} className="flex items-center gap-6">
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 dark:text-white line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-orange-600 font-black">
                      {formatCurrency(item.price)}
                    </p>

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 p-1 rounded-xl border border-gray-100 dark:border-gray-700">
                        <button
                          onClick={() => updateQuantity(item.id, "minus")}
                          className="p-1 hover:text-orange-600"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-black text-sm w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, "plus")}
                          className={`p-1 transition-colors ${
                            item.quantity >= item.stock
                              ? "text-gray-300 cursor-not-allowed"
                              : "hover:text-orange-600"
                          }`}
                          disabled={item.quantity >= item.stock}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
