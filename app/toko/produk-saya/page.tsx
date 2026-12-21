import ProductSayaClient from "@/components/ProductSayaClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STATUS_PRODUCT_VALUES } from "@/lib/zod";
import { Prisma, StatusProduct } from "@prisma/client";
import { redirect } from "next/navigation";

// Next.js 15: searchParams adalah Promise
export default async function MyProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await auth();
  const params = await searchParams;

  const search = typeof params.search === "string" ? params.search : undefined;
  const status = typeof params.status === "string" ? params.status : "semua";
  const limit = 10;
  const page = Math.max(1, Number(params.page) || 1);

  if (!session?.user || session.user.role !== "PENJUAL") {
    return redirect("/");
  }

  // tokoId selalu dibaca dari database (lihat callback jwt). Kalau kosong,
  // penjual belum membuat toko. Tanpa pengecekan ini, filter `tokoId: undefined`
  // diabaikan Prisma dan produk semua toko ikut tampil.
  const tokoId = session.user.tokoId;

  if (!tokoId) {
    return redirect("/toko/profile");
  }

  const isValidStatus = (STATUS_PRODUCT_VALUES as readonly string[]).includes(
    status,
  );

  // Bangun kondisi query yang bersih
  const whereCondition: Prisma.ProductWhereInput = {
    tokoId: tokoId,
    // Gunakan pengecekan kondisional yang aman untuk Prisma
    ...(isValidStatus ? { status: status as StatusProduct } : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }
      : {}),
  };
  // Transaction untuk ambil Data sekaligus Total Count (buat pagination di UI)
  const [products, totalCount, verified] = await prisma.$transaction([
    prisma.product.findMany({
      where: whereCondition,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where: whereCondition }),

    prisma.toko.findFirst({
      where: { id: tokoId },
      select: { isVerified: true },
    }),
  ]);

  const formatedProducts = products.map((product) => ({
    id: product.id,
    nama: product.name,
    price: product.price,
    stock: product.stock,
    status: product.status,
    images: product.images,
    discount: product.discount,
    category: product.category,
    description: product.description,
    slug: product.slug,
  }));

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <ProductSayaClient
      products={formatedProducts}
      totalCount={totalCount}
      currentPage={page}
      totalPages={totalPages}
      verified={verified?.isVerified}
    />
  );
}
