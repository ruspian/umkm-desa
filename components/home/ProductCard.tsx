import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/formatRupiah";
import { hargaAkhir } from "@/lib/discount";
import type { HomeProductType } from "@/types/product";

export const ProductCard = ({ product: p }: { product: HomeProductType }) => {
  const price = p.price ?? 0;
  const discount = p.discount ?? 0;
  const finalPrice = hargaAkhir(price, discount);

  return (
    <Link
      href={`/product/${p.slug}`}
      className="group flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50 dark:bg-brand-950">
        <Image
          src={p.images}
          alt={p.name as string}
          fill
          sizes="(min-width:1024px) 16vw, (min-width:768px) 25vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-cabai-500 px-2.5 py-1 text-xs font-bold text-white">
            Hemat {discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-0.5">
        <p className="truncate text-xs text-muted-foreground">
          {p.toko?.namaToko as string}
        </p>
        <h3 className="font-sans text-sm leading-snug font-semibold line-clamp-2 text-foreground">
          {p.name as string}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="font-display text-base font-bold text-brand-700 dark:text-kunyit-400">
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
