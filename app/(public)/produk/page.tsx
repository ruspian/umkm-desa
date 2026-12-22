import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { Category, Prisma, StatusProduct } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { PRODUCT_CATEGORIES } from "@/lib/zod";
import KategoriFilter from "@/components/KategoriFilter";
import ProductPagination from "@/components/ProductPagination";
import { ProductCard } from "@/components/home/ProductCard";

export const metadata: Metadata = {
  title: "Jelajah Produk",
  description: "Semua produk UMKM yang sudah diverifikasi admin.",
};

const ITEMS_PER_PAGE = 12;

const SORTS = [
  { key: "terbaru", label: "Terbaru", orderBy: { createdAt: "desc" } },
  { key: "termurah", label: "Termurah", orderBy: { price: "asc" } },
  { key: "termahal", label: "Termahal", orderBy: { price: "desc" } },
] as const satisfies readonly {
  key: string;
  label: string;
  orderBy: Prisma.ProductOrderByWithRelationInput;
}[];

const pick = (v: string | string[] | undefined) =>
  typeof v === "string" ? v : "";

export default async function ProdukPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const rawKategori = pick(params.kategori);
  // kategori ngawur diabaikan supaya query Prisma tidak error
  const kategori = (PRODUCT_CATEGORIES as readonly string[]).includes(rawKategori)
    ? (rawKategori as Category)
    : null;
  const search = pick(params.search).trim().slice(0, 100);
  const sort = SORTS.find((s) => s.key === pick(params.urut)) ?? SORTS[0];
  const currentPage = Math.max(1, Number(params.page) || 1);

  // hanya produk yang disetujui, ada stok, dan tokonya terverifikasi
  const where: Prisma.ProductWhereInput = {
    status: "Approved" as StatusProduct,
    stock: { gt: 0 },
    toko: publicTokoWhere(),
    ...(kategori ? { category: kategori } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
            {
              description: {
                contains: search,
                mode: "insensitive" as Prisma.QueryMode,
              },
            },
          ],
        }
      : {}),
  };

  const [totalItems, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: sort.orderBy,
      include: { toko: { select: { namaToko: true, logo: true } } },
      skip: (currentPage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
  ]);
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const sortHref = (key: string) => {
    const p = new URLSearchParams();
    if (kategori) p.set("kategori", kategori);
    if (search) p.set("search", search);
    if (key !== SORTS[0].key) p.set("urut", key);
    return `/produk${p.size ? `?${p.toString()}` : ""}`;
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12">
      <div className="mb-8 max-w-2xl">
        <h1 data-reveal className="font-display text-4xl font-extrabold sm:text-5xl">
          {search ? `Hasil untuk "${search}"` : "Jelajah produk"}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {totalItems > 0
            ? `${totalItems} produk dari penjual yang sudah diverifikasi admin.`
            : "Belum ada produk yang cocok."}
        </p>
      </div>

      <div className="mb-3">
        <Suspense>
          <KategoriFilter />
        </Suspense>
      </div>

      <nav
        aria-label="Urutkan produk"
        className="mb-8 flex flex-wrap items-center gap-2 text-sm"
      >
        <span className="mr-1 text-muted-foreground">Urutkan</span>
        {SORTS.map((s) => (
          <Link
            key={s.key}
            href={sortHref(s.key)}
            aria-current={s.key === sort.key ? "true" : undefined}
            className={`rounded-full border-[1.5px] px-3.5 py-1.5 font-semibold transition-colors ${
              s.key === sort.key
                ? "border-ink bg-brand-200"
                : "border-transparent hover:bg-brand-200/60"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div data-reveal className="pop-card flex flex-col items-center justify-center rounded-3xl bg-card px-6 py-16 text-center">
          <SearchX size={40} className="mb-4 text-muted-foreground" />
          <p className="text-lg font-bold">Produk tidak ditemukan</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Coba kata kunci lain, atau tampilkan semua produk.
          </p>
          <Link
            href="/produk"
            className="pop-btn mt-5 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-fixed"
          >
            Tampilkan semua produk
          </Link>
        </div>
      )}

      <Suspense>
        <ProductPagination totalPages={totalPages} currentPage={currentPage} />
      </Suspense>
    </main>
  );
}
