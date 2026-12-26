import { AlertTriangle } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PromoKit from "@/components/PromoKit";
import { auth } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { buildPromoCaptions, tokoCardInput, tokoShareUrl } from "@/lib/promo";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { isTokoActive } from "@/lib/toko-status";

export const metadata: Metadata = { title: "Kartu promosi toko" };

export default async function KartuPromosiPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "PENJUAL") redirect("/");

  const toko = await prisma.toko.findUnique({
    where: { userId: session.user.id },
    select: {
      slug: true,
      namaToko: true,
      logo: true,
      isVerified: true,
      activeUntil: true,
    },
  });

  // belum punya profil toko: lengkapi dulu
  if (!toko) redirect("/toko/profile");

  const { siteName } = await getSiteSettings();
  const url = tokoShareUrl(getBaseUrl(), toko.slug);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Kartu promosi</h1>
        <p className="mt-1 font-medium text-muted-foreground">
          Cetak dan tempel di tokomu, atau kirim ke status dan grup WhatsApp.
          Pembeli tinggal scan untuk membuka tokomu.
        </p>
      </div>

      {!isTokoActive(toko) && (
        <div className="flex items-start gap-4 rounded-3xl border border-amber-100 bg-amber-50 p-6">
          <AlertTriangle className="shrink-0 text-amber-600" />
          <div className="space-y-1">
            <p className="font-bold text-amber-700">Tokomu belum tampil ke pembeli</p>
            <p className="text-sm text-amber-700/80">
              Link di kartu baru bisa dibuka setelah toko diverifikasi dan masih
              aktif. Kartunya boleh disiapkan dulu, tapi jangan disebar sebelum itu.
            </p>
          </div>
        </div>
      )}

      <PromoKit
        cards={[
          {
            id: "toko",
            label: "Tokoku",
            fileBase: toko.slug,
            alt: `Kartu promosi ${toko.namaToko}`,
            input: tokoCardInput({
              name: toko.namaToko,
              siteName,
              url,
              logoUrl: toko.logo,
            }),
            captions: buildPromoCaptions(toko.namaToko, url),
            captionsHint:
              "Pasang gambar kartu di status, lalu tempel teks ini sebagai keterangan.",
            tips: {
              title: "Supaya pembeli mau scan",
              items: [
                "Tempel di etalase, meja kasir, atau kemasan, setinggi mata.",
                "Bilang ke pembeli: scan, pilih produk, lalu kirim pesanan.",
                "Balas chat pelanggan lama dengan link tokomu, bukan menjawab satu-satu.",
              ],
            },
          },
        ]}
      />
    </div>
  );
}
