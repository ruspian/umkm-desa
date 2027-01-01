"use client";

import { formatCurrency } from "@/lib/formatRupiah";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Pagination from "./Pagination";

type ProductList = {
  id: string;
  name: string;
  price: number;
  images: string[];
  slug: string;
  discount: number;
  hasDiscount: boolean;
  finalPrice: number;
};

interface ProductListSellerProps {
  products: ProductList[];
  totalPage: number;
  currentPage: number;
}
const ProductListSeller = ({
  products,
  totalPage,
  currentPage,
}: ProductListSellerProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const handleChangePage = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:py-16">
      <h2 className="mb-8 font-display text-3xl font-extrabold tracking-tight">
        Semua produk toko
      </h2>

      {products.length === 0 ? (
        <p className="pop-card rounded-3xl bg-card p-8 text-center text-muted-foreground">
          Toko ini belum punya produk yang tayang.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              data-reveal
              href={`/product/${product.slug}`}
              className="pop-card group flex flex-col overflow-hidden rounded-2xl bg-card transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--pop)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <div className="relative aspect-[4/5] overflow-hidden border-b-[1.5px] border-ink bg-crust">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  sizes="(min-width:1024px) 22vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {product.hasDiscount && (
                  <span className="absolute left-2.5 top-2.5 rounded-full border-[1.5px] border-ink bg-cabai-500 px-2.5 py-0.5 text-xs font-bold text-white">
                    Hemat {product.discount}%
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 p-3">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
                  {product.name}
                </h3>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-base font-extrabold text-brand-700">
                    {formatCurrency(product.finalPrice)}
                  </span>
                  {product.hasDiscount && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatCurrency(product.price)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-4">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPage}
          handlePageChange={handleChangePage}
        />
      </div>
    </section>
  );
};

export default ProductListSeller;
