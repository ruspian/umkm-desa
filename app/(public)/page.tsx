import HomeClient from "@/components/HomeClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { PRODUCT_CATEGORIES } from "@/lib/zod";
import { Category, Prisma, StatusProduct } from "@prisma/client";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawKategori = typeof params?.kategori === "string" ? params.kategori : "";
  // kategori ngawur diabaikan supaya query Prisma tidak error
  const kategori = (PRODUCT_CATEGORIES as readonly string[]).includes(rawKategori)
    ? (rawKategori as Category)
    : "semua";
  const search =
    typeof params?.search === "string" ? params.search.trim().slice(0, 100) : "";

  const session = await auth();
  const user = session?.user ?? null;

  const ITEMS_PER_PAGE = 12;
  const currentPage = Math.max(1, Number(params?.page) || 1);

  // hanya produk yang sudah disetujui, ada stok, dan tokonya terverifikasi
  const baseWhere = {
    status: "Approved" as StatusProduct,
    stock: { gt: 0 },
    toko: publicTokoWhere(),
  };

  const whereClause = {
    ...baseWhere,
    ...(kategori !== "semua" ? { category: kategori } : {}),
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as Prisma.QueryMode,
              },
            },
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

  const totalItems = await prisma.product.count({ where: whereClause });
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const includeToko = { toko: { select: { namaToko: true, logo: true } } };
  const isBrowsingAll = kategori === "semua" && !search;

  // Rekomendasi: produk terbaru, hanya di halaman 1 saat tidak mencari/filter
  const featuredProducts =
    isBrowsingAll && currentPage === 1
      ? await prisma.product.findMany({
          where: baseWhere,
          include: includeToko,
          orderBy: { createdAt: "desc" },
          take: 8,
        })
      : [];

  //  Semua Produk + Filter Kategori + Search (dengan pagination)
  const allProducts = await prisma.product.findMany({
    where: whereClause,
    orderBy: { updatedAt: "desc" },
    include: includeToko,
    skip: (currentPage - 1) * ITEMS_PER_PAGE,
    take: ITEMS_PER_PAGE,
  });

  // Satu toko sungguhan untuk bagian "kisah": terbaru yang punya logo dan deskripsi
  const kisah =
    isBrowsingAll && currentPage === 1
      ? await prisma.toko.findFirst({
          where: {
            ...publicTokoWhere(),
            logo: { not: null },
            deskripsi: { not: null },
          },
          orderBy: { createdAt: "desc" },
          select: { namaToko: true, slug: true, deskripsi: true, logo: true, alamat: true },
        })
      : null;
  const kisahToko =
    kisah?.logo && kisah.deskripsi && kisah.deskripsi.trim().length >= 40
      ? {
          namaToko: kisah.namaToko,
          slug: kisah.slug,
          deskripsi: kisah.deskripsi.trim(),
          logo: kisah.logo,
          alamat: kisah.alamat,
        }
      : null;

  return (
    <HomeClient
      featuredProducts={featuredProducts}
      allProducts={allProducts}
      totalPages={totalPages}
      currentPage={currentPage}
      user={user}
      kisahToko={kisahToko}
    />
  );
}
