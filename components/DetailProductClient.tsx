"use client";

import { ShieldCheck, ChevronLeft, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import { formatCurrency } from "@/lib/formatRupiah";
import { hargaAkhir } from "@/lib/discount";
import { toast } from "sonner";
import { useSite } from "@/providers/siteProvider";
import { HomeProductType } from "@/types/product";
import { useState } from "react";

type DetailProductProps = {
  product: HomeProductType;
};

const DetailProductClient = ({ product }: DetailProductProps) => {
  const router = useRouter();
  const { siteName } = useSite();
  const addItem = useCart((state) => state.addItem);
  const [activeImage, setActiveImage] = useState(0);

  const variants = product.variants ?? [];
  const [option1, setOption1] = useState<string | undefined>(undefined);
  const [option2, setOption2] = useState<string | undefined>(undefined);

  const option1Values = [...new Set(variants.map((v) => v.option1).filter((v): v is string => !!v))];
  const option2Values = [
    ...new Set(
      variants
        .filter((v) => !option1 || v.option1 === option1)
        .map((v) => v.option2)
        .filter((v): v is string => !!v),
    ),
  ];

  const selectedVariant = product.hasVariants
    ? variants.find(
        (v) =>
          v.option1 === option1 &&
          (product.variantOption2Name ? v.option2 === option2 : true),
      )
    : undefined;

  const variantNotPicked =
    product.hasVariants &&
    (!option1 || (!!product.variantOption2Name && !option2));

  const isOutOfStock = product.hasVariants
    ? !!selectedVariant && selectedVariant.stock <= 0
    : product.stock <= 0;

  const images = product.images.length > 0 ? product.images : [""];

  const price = product?.price ?? 0;
  const discount = product?.discount ?? 0;
  const isDiscount = discount > 0;

  const displayPrice = selectedVariant ? selectedVariant.price : price;
  const priceWithDiscount = hargaAkhir(displayPrice, discount);

  const handleAddToCart = () => {
    if (product.hasVariants && (!selectedVariant || variantNotPicked)) {
      toast.error("Pilih varian dulu ya.");
      return;
    }

    const variantLabel = selectedVariant
      ? [selectedVariant.option1, selectedVariant.option2].filter(Boolean).join(" - ")
      : "";

    const result = addItem({
      id: selectedVariant ? `${product.id}::${selectedVariant.id}` : product.id,
      productId: product.id,
      variantId: selectedVariant?.id,
      name: variantLabel ? `${product.name} (${variantLabel})` : product.name,
      price: priceWithDiscount,
      image: images[0],
      tokoName: product!.toko?.namaToko as string,
      tokoWa: product!.toko?.noWhatsapp || "",
      quantity: 1,
      stock: selectedVariant ? selectedVariant.stock : product.stock,
      tokoId: product!.toko?.id as string,
    });

    if (result === "max") {
      toast.error(
        `Stok hanya ${selectedVariant ? selectedVariant.stock : product.stock}, semuanya sudah ada di keranjangmu.`,
      );
      return;
    }

    toast.success("Masuk keranjang", {
      action: { label: "Lihat keranjang", onClick: () => router.push("/keranjang") },
    });
  };
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <Link
        href="/produk"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft size={18} /> Semua produk
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start space-y-3">
          <div
            data-reveal="pop"
            className="pop-card relative aspect-square overflow-hidden rounded-3xl bg-crust"
          >
            <Image
              src={images[activeImage]}
              alt={product?.name as string}
              width={720}
              height={720}
              priority
              className="h-full w-full object-cover"
            />
            {isDiscount && (
              <span className="absolute left-4 top-4 rounded-full border-[1.5px] border-ink bg-cabai-500 px-3 py-1 text-sm font-extrabold text-white">
                Hemat {discount}%
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative size-16 shrink-0 overflow-hidden rounded-2xl border-[1.5px] transition-opacity md:size-20 ${
                    i === activeImage
                      ? "border-ink"
                      : "border-ink/15 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={url}
                    alt={`${product?.name} - foto ${i + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h1
              data-reveal
              className="font-display text-4xl font-extrabold text-balance md:text-5xl"
            >
              {product?.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-display text-4xl font-extrabold text-brand-700">
                {product.hasVariants && !selectedVariant && "Mulai "}
                {formatCurrency(priceWithDiscount)}
              </p>
              {isDiscount && (
                <p className="text-base font-medium text-muted-foreground line-through">
                  {formatCurrency(price)}
                </p>
              )}
            </div>

            {!variantNotPicked && (
              <p className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                <span
                  className={`size-2.5 rounded-full ${isOutOfStock ? "bg-cabai-500" : "bg-emerald-500"}`}
                />
                {isOutOfStock
                  ? "Stok habis"
                  : `Tersisa ${selectedVariant ? selectedVariant.stock : product.stock} unit`}
              </p>
            )}
          </div>

          {product.hasVariants && (
            <div className="space-y-4">
              {product.variantOption1Name && option1Values.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-bold">{product.variantOption1Name}</p>
                  <div className="flex flex-wrap gap-2">
                    {option1Values.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setOption1(value);
                          setOption2(undefined);
                        }}
                        className={`rounded-full border-[1.5px] px-4 py-1.5 text-sm font-bold transition-colors ${
                          option1 === value
                            ? "border-ink bg-brand-500 text-ink-fixed"
                            : "border-ink/20 hover:bg-brand-200/60"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.variantOption2Name && (
                <div className="space-y-2">
                  <p className="text-sm font-bold">{product.variantOption2Name}</p>
                  <div className="flex flex-wrap gap-2">
                    {option2Values.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setOption2(value)}
                        className={`rounded-full border-[1.5px] px-4 py-1.5 text-sm font-bold transition-colors ${
                          option2 === value
                            ? "border-ink bg-brand-500 text-ink-fixed"
                            : "border-ink/20 hover:bg-brand-200/60"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="rounded-3xl border-[1.5px] border-ink/15 bg-card p-6">
            <h2 className="mb-2 font-display text-base font-extrabold">
              Tentang produk ini
            </h2>
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
              {product?.description}
            </p>
          </div>

          <Link
            href={`/seller/${product?.toko?.slug}`}
            className="pop-card group flex items-center justify-between gap-4 rounded-3xl bg-card p-5 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex min-w-0 items-center gap-4">
              {product?.toko?.logo ? (
                <Image
                  src={product.toko.logo}
                  alt={product.toko.namaToko as string}
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-2xl border-[1.5px] border-ink object-cover"
                />
              ) : (
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-brand-100 font-display text-xl font-extrabold text-brand-700">
                  {(product?.toko?.namaToko as string)?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-muted-foreground">
                  Dijual oleh
                </p>
                <h3 className="truncate font-display text-lg font-extrabold">
                  {product?.toko?.namaToko}
                </h3>
                <p className="truncate text-sm text-muted-foreground">
                  {product?.toko?.alamat}
                </p>
              </div>
            </div>
            <ChevronRight className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>

          <div className="sticky bottom-4 z-10 lg:static">
            <button
              type="button"
              disabled={isOutOfStock || variantNotPicked}
              onClick={handleAddToCart}
              className={`flex w-full items-center justify-center gap-3 rounded-full py-4 text-lg font-bold ${
                isOutOfStock || variantNotPicked
                  ? "cursor-not-allowed border-[1.5px] border-ink/20 bg-crust text-muted-foreground"
                  : "pop-btn bg-brand-500 text-ink-fixed"
              }`}
            >
              {variantNotPicked ? (
                "Pilih varian dulu"
              ) : isOutOfStock ? (
                "Maaf, stok habis"
              ) : (
                <>
                  <ShoppingBag size={22} /> Masukkan keranjang
                </>
              )}
            </button>
          </div>

          <p className="flex items-center gap-3 border-t border-ink/15 pt-5 text-sm font-semibold text-muted-foreground">
            <ShieldCheck className="shrink-0 text-emerald-600" size={22} />
            Produk ini sudah lolos kurasi tim {siteName}.
          </p>
        </div>
      </div>
    </main>
  );
};

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
      viewBox="0 0 24 24"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default DetailProductClient;
