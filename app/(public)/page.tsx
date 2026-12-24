import HomeClient from "@/components/HomeClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { pickSeeded, rankFair } from "@/lib/etalase";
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

  const includeToko = {
    toko: { select: { namaToko: true, logo: true, createdAt: true } },
  };

  // Etalase: produk yang disetujui, ada stok, tokonya terverifikasi. Urutannya adil
  // antar toko (lihat lib/etalase.ts), bukan sekadar yang terbaru.
  const candidates = await prisma.product.findMany({
    where: {
      status: "Approved" as StatusProduct,
      stock: { gt: 0 },
      toko: publicTokoWhere(),
    },
    include: includeToko,
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  const byId = new Map(candidates.map((p) => [p.id, p]));
  const featuredProducts = rankFair(
    candidates.map((p) => ({
      id: p.id,
      tokoId: p.tokoId,
      createdAt: p.createdAt,
      discount: p.discount,
      tokoCreatedAt: p.toko.createdAt,
    })),
  )
    .slice(0, 5)
    .map((id) => byId.get(id)!);

  // Satu toko sungguhan untuk bagian "kisah", bergilir antar toko yang punya logo dan deskripsi
  const kisahCandidates = await prisma.toko.findMany({
    where: {
      ...publicTokoWhere(),
      logo: { not: null },
      deskripsi: { not: null },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      namaToko: true,
      slug: true,
      deskripsi: true,
      logo: true,
      alamat: true,
    },
  });
  const kisah = pickSeeded(
    kisahCandidates.filter((t) => (t.deskripsi?.trim().length ?? 0) >= 40),
  );
  const kisahToko =
    kisah?.logo && kisah.deskripsi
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
