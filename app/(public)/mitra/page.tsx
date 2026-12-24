import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { countUniqueBuyers } from "@/lib/mitra-score";
import { MitraBoard, type Mitra } from "@/components/home/MitraBoard";

export const metadata: Metadata = {
  title: "Mitra UMKM",
  description: "Penjual yang sudah bergabung, diurutkan dari jumlah pembeli yang sudah menerima pesanannya.",
};

export default async function MitraPage() {
  const session = await auth();
  const [tokos, selesai, produk] = await Promise.all([
    prisma.toko.findMany({
      where: publicTokoWhere(),
      select: {
        id: true,
        namaToko: true,
        slug: true,
        logo: true,
        alamat: true,
        userId: true,
        noWhatsapp: true,
      },
    }),
    prisma.order.findMany({
      // hanya pesanan yang sudah dikonfirmasi diterima pembeli
      where: { status: "COMPLETED", receivedAt: { not: null } },
      select: { id: true, tokoId: true, buyerId: true, buyerWhatsapp: true },
    }),
    prisma.product.groupBy({
      by: ["tokoId"],
      where: { status: "Approved", stock: { gt: 0 } },
      _count: { _all: true },
    }),
  ]);

  const selesaiBy = countUniqueBuyers(
    selesai,
    new Map(tokos.map((t) => [t.id, t])),
  );
  const produkBy = new Map(produk.map((r) => [r.tokoId, r._count._all]));

  // urut: pembeli terbanyak, lalu produk tersedia, lalu nama
  const ranked: Mitra[] = tokos
    .map((t) => ({
      id: t.id,
      namaToko: t.namaToko,
      slug: t.slug,
      logo: t.logo,
      alamat: t.alamat,
      selesai: selesaiBy.get(t.id) ?? 0,
      produk: produkBy.get(t.id) ?? 0,
    }))
    .sort(
      (a, b) =>
        b.selesai - a.selesai ||
        b.produk - a.produk ||
        a.namaToko.localeCompare(b.namaToko, "id"),
    )
    .slice(0, 50);

  return <MitraBoard ranked={ranked} user={session?.user ?? null} />;
}
