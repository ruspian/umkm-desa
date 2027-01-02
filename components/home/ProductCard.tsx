import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/formatRupiah";
import { hargaAkhir } from "@/lib/discount";
import type { HomeProductType } from "@/types/product";

type ProductCardProps = {
  product: HomeProductType;
  // tampilan besar untuk kotak utama bento
  large?: boolean;
  // tandai produk yang baru diunggah
  isNew?: boolean;
};

export const ProductCard = ({ product: p, large, isNew }: ProductCardProps) => {
  const price = p.price ?? 0;
  const discount = p.discount ?? 0;
  const finalPrice = hargaAkhir(price, discount);

  return (
    <Link
      data-reveal
      href={`/product/${p.slug}`}
      className={`pop-card group flex h-full flex-col overflow-hidden rounded-2xl bg-card transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--pop)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink`}
    >
      <div
        className={`relative overflow-hidden border-b-[1.5px] border-ink bg-crust ${ large ?"min-h-64 flex-1" : "aspect-[4/5]"
        }`}
      >
        <Image
          src={p.images[0]}
          alt={p.name as string}
          fill
          sizes={
            large
              ? "(min-width:1024px) 40vw, 100vw"
              : "(min-width:1024px) 16vw, (min-width:768px) 25vw, 50vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-full border-[1.5px] border-ink bg-cabai-500 px-2.5 py-0.5 text-xs font-bold text-white">
              Hemat {discount}%
            </span>
          )}
          {isNew && (
            <span className="rounded-full border-[1.5px] border-ink bg-brand-500 px-2.5 py-0.5 text-xs font-bold text-ink-fixed">
              Baru masuk
            </span>
          )}
        </div>
      </div>

      <div className={`flex flex-col gap-1 ${large ?"p-5" : "p-3"}`}>
        <p className="truncate text-xs text-muted-foreground">
          {p.toko?.namaToko as string}
        </p>
        <h3
          className={`line-clamp-2 font-sans leading-snug font-semibold text-foreground ${ large ?"text-lg" : "text-sm"
          }`}
        >
          {p.name as string}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span
            className={`font-display font-extrabold text-brand-700 ${ large ?"text-2xl" : "text-base"
            }`}
          >
            {p.hasVariants && "Mulai "}
            {formatCurrency(finalPrice)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-muted-foreground line-through">
              {formatCurrency(price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
