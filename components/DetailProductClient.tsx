"use client";

import { ShieldCheck, ChevronLeft, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import { formatCurrency } from "@/lib/formatRupiah";
import { hargaAkhir } from "@/lib/discount";
import { toast } from "sonner";
import { HomeProductType } from "@/types/product";

type DetailProductProps = {
  product: HomeProductType;
};

const DetailProductClient = ({ product }: DetailProductProps) => {
  const router = useRouter();
  const addItem = useCart((state) => state.addItem);

  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    const result = addItem({
      id: product!.id,
      name: product!.name,
      price: priceWithDiscount,
      image: product!.images,
      tokoName: product!.toko?.namaToko as string,
      tokoWa: product!.toko?.noWhatsapp || "",
      quantity: 1,
      stock: product!.stock,
      tokoId: product!.toko?.id as string,
    });

    if (result === "max") {
      toast.error(`Stok hanya ${product.stock}, semuanya sudah ada di keranjangmu.`);
      return;
    }

    toast.success("Masuk keranjang", {
      action: { label: "Lihat keranjang", onClick: () => router.push("/keranjang") },
    });
  };

  const price = product?.price ?? 0;
  const discount = product?.discount ?? 0;
  const isDiscount = discount > 0;

  const priceWithDiscount = hargaAkhir(price, discount);
  return (
    <main className="max-w-7xl mx-auto px-4 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-gray-500 font-bold mb-8 hover:text-brand-600 transition-colors"
      >
        <ChevronLeft size={20} /> Kembali Belanja
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-gray-100 border border-gray-100 shadow-2xl">
            <Image
              src={product?.images as string}
              alt={product?.name as string}
              width={500}
              height={500}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-2">
            <h1 data-reveal className="font-display text-5xl font-bold text-gray-900">
              {product?.name}
            </h1>
            <div className="flex items-center gap-4">
              <p className="text-3xl font-bold text-brand-600">
                {formatCurrency(priceWithDiscount)}
              </p>

              {isDiscount && (
                <p className="text-sm font-medium text-gray-500 line-through">
                  {formatCurrency(price)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${isOutOfStock ?"bg-red-500" : "bg-emerald-500"}`}
              />
              <p className="text-xs font-bold text-gray-500">
                {isOutOfStock ? "Stok Habis" : `Tersisa ${product.stock} unit`}
              </p>
            </div>
          </div>

          <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-2 text-xs">
              Deskripsi Produk
            </h3>
            <p className="text-gray-500 leading-relaxed font-medium">
              {product?.description}
            </p>
          </div>

          <Link
            href={`/seller/${product?.toko?.slug}`}
            className="flex items-center justify-between p-6 border-2 border-gray-100 rounded-3xl hover:border-brand-500 transition-all group"
          >
            <div className="flex items-center gap-4">
              {product?.toko?.logo ? (
                <Image
                  src={product.toko.logo}
                  alt={product.toko.namaToko as string}
                  width={56}
                  height={56}
                  className="size-14 rounded-2xl border-[1.5px] border-ink object-cover"
                />
              ) : (
                <div className="flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-brand-100 font-display text-xl font-extrabold text-brand-700">
                  {(product?.toko?.namaToko as string)?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-gray-400">
                  Penjual
                </p>
                <h4 className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">
                  {product?.toko?.namaToko}
                </h4>
                <p className="text-xs text-gray-500 font-medium">
                  {product?.toko?.alamat}
                </p>
              </div>
            </div>
            <ChevronRight className="text-gray-300 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
          </Link>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`flex flex-1 items-center justify-center gap-3 rounded-3xl py-5 text-lg font-bold transition-all ${
                isOutOfStock
                  ? "cursor-not-allowed bg-gray-100 text-gray-400"
                  : "pop-btn bg-brand-500 text-ink-fixed"
              }`}
            >
              {isOutOfStock ? (
                "Maaf, stok habis"
              ) : (
                <>
                  <ShoppingBag size={24} /> Masukkan keranjang
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-4 py-4 border-t border-gray-100">
            <ShieldCheck className="text-emerald-500" size={24} />
            <p className="text-sm font-bold text-gray-500">
              Produk ini telah melewati verifikasi kurasi tim ASLISINI.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      viewBox="0 0 24 24"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default DetailProductClient;
