import HomeClient from "@/components/HomeClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { StatusProduct } from "@prisma/client";
import { redirect } from "next/navigation";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  // Tautan lama (/?search=..., /?kategori=...) dialihkan ke katalog
  if (typeof params.search === "string" || typeof params.kategori === "string") {
    const q = new URLSearchParams();
    if (typeof params.search === "string") q.set("search", params.search);
    if (typeof params.kategori === "string") q.set("kategori", params.kategori);
    redirect(`/produk?${q.toString()}`);
  }

  const session = await auth();
  const user = session?.user ?? null;

  const includeToko = { toko: { select: { namaToko: true, logo: true } } };

  // Etalase: produk terbaru yang disetujui, ada stok, tokonya terverifikasi
  const featuredProducts = await prisma.product.findMany({
    where: {
      status: "Approved" as StatusProduct,
      stock: { gt: 0 },
      toko: publicTokoWhere(),
    },
    include: includeToko,
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  // Satu toko sungguhan untuk bagian "kisah": terbaru yang punya logo dan deskripsi
  const kisah = await prisma.toko.findFirst({
    where: {
      ...publicTokoWhere(),
      logo: { not: null },
      deskripsi: { not: null },
    },
    orderBy: { createdAt: "desc" },
    select: { namaToko: true, slug: true, deskripsi: true, logo: true, alamat: true },
  });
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
      user={user}
      kisahToko={kisahToko}
    />
  );
}
