import TambahPoductClient from "@/components/TambahProductClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getWebConfig } from "@/lib/config";
import { effectiveProductLimit } from "@/lib/toko-status";

export default async function TambahPoductPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "PENJUAL") {
    redirect("/");
  }

  const [toko, { defaultProductLimit }] = await Promise.all([
    prisma.toko.findUnique({
      where: { userId: session.user.id },
      select: {
        isVerified: true,
        activeUntil: true,
        productLimit: true,
        _count: { select: { products: true } },
      },
    }),
    getWebConfig(),
  ]);

  // alasan tombol upload dikunci selain belum diverifikasi
  let blockedMessage: string | undefined;
  if (toko?.isVerified) {
    const limit = effectiveProductLimit(toko.productLimit, defaultProductLimit);

    if (toko.activeUntil && toko.activeUntil <= new Date()) {
      blockedMessage =
        "Masa aktif toko sudah habis. Hubungi admin untuk perpanjangan.";
    } else if (limit !== null && toko._count.products >= limit) {
      blockedMessage = `Batas ${limit} produk sudah tercapai. Hapus produk lama atau hubungi admin untuk menambah kuota.`;
    }
  }

  return (
    <TambahPoductClient
      isVerified={toko?.isVerified}
      blockedMessage={blockedMessage}
    />
  );
}
