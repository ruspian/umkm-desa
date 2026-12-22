import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publicTokoWhere } from "@/lib/toko-status";
import { MitraBoard, type Mitra } from "@/components/home/MitraBoard";

export const metadata: Metadata = {
  title: "Mitra UMKM",
  description: "Penjual yang sudah bergabung, diurutkan dari pesanan selesai terbanyak.",
};

export default async function MitraPage() {
  const session = await auth();
  const [tokos, selesai, produk] = await Promise.all([
    prisma.toko.findMany({
      where: publicTokoWhere(),
      select: { id: true, namaToko: true, slug: true, logo: true, alamat: true },
    }),
    prisma.order.groupBy({
      by: ["tokoId"],
      where: { status: "COMPLETED" },
      _count: { _all: true },
    }),
    prisma.product.groupBy({
      by: ["tokoId"],
      where: { status: "Approved", stock: { gt: 0 } },
      _count: { _all: true },
    }),
  ]);

  const selesaiBy = new Map(selesai.map((r) => [r.tokoId, r._count._all]));
  const produkBy = new Map(produk.map((r) => [r.tokoId, r._count._all]));

  // urut: pesanan selesai terbanyak, lalu produk tersedia, lalu nama
  const ranked: Mitra[] = tokos
    .map((t) => ({
      ...t,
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
