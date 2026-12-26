import { AlertTriangle } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PromoKit from "@/components/PromoKit";
import { auth } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { getWebConfig } from "@/lib/config";
import {
  buildBuyerCaptions,
  buildSellerCaptions,
  buyerCardInput,
  sellerCardInput,
} from "@/lib/promo";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Template promosi" };

export default async function PromosiAdminPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/");

  const [{ siteName, slogan }, { isOpenSellerRegistration }] = await Promise.all([
    getSiteSettings(),
    getWebConfig(),
  ]);
  const baseUrl = getBaseUrl();
  const sellerUrl = `${baseUrl}/register`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-extrabold">Template promosi</h1>
        <p className="mt-1 max-w-2xl font-medium text-muted-foreground">
          Kartu QR siap cetak dan siap kirim ke status atau grup WhatsApp untuk
          memperkenalkan {siteName}: satu untuk mengajak pembeli, satu untuk
          mengajak pemilik usaha membuka toko.
        </p>
      </div>

      {!isOpenSellerRegistration && (
        <div className="flex items-start gap-4 rounded-3xl border border-amber-100 bg-amber-50 p-6">
          <AlertTriangle className="shrink-0 text-amber-600" />
          <div className="space-y-1">
            <p className="font-bold text-amber-700">
              Pendaftaran penjual mandiri sedang ditutup
            </p>
            <p className="text-sm text-amber-700/80">
              Pemilik usaha yang mendaftar lewat kartu ajakan belum bisa memilih
              &quot;jadi penjual&quot; sendiri. Buka dulu di Konfigurasi, atau ubah
              peran mereka lewat Daftar Pengguna.
            </p>
          </div>
        </div>
      )}

      <PromoKit
        cards={[
          {
            id: "pembeli",
            label: "Untuk pembeli",
            fileBase: "pembeli",
            alt: `Kartu ajakan belanja di ${siteName}`,
            input: buyerCardInput({ siteName, slogan, url: baseUrl }),
            captions: buildBuyerCaptions(siteName, baseUrl),
            captionsHint:
              "Pasang gambar kartu di status atau grup warga, lalu tempel teks ini sebagai keterangan.",
            tips: {
              title: "Supaya pembeli datang",
              items: [
                "Kirim ke grup warga dan grup RT, bukan hanya ke status pribadi.",
                "Cetak A5 dan titipkan di warung yang sudah bergabung.",
                "Sebut produk yang ada, misalnya keripik atau madu, supaya orang tahu isinya.",
              ],
            },
          },
          {
            id: "penjual",
            label: "Ajak UMKM",
            fileBase: "ajak-umkm",
            alt: `Kartu ajakan membuka toko di ${siteName}`,
            input: sellerCardInput({ siteName, url: sellerUrl }),
            captions: buildSellerCaptions(siteName, sellerUrl),
            captionsHint:
              "Kirim ke pemilik usaha atau grup pelaku UMKM bersama gambar kartunya.",
            tips: {
              title: "Supaya pemilik usaha mau daftar",
              items: [
                "Datangi langsung, tunjukkan contoh toko yang sudah jalan, dan bantu mendaftarkannya.",
                "Bawa kartu A5 cetak sebagai tanda mata supaya mereka punya tempat melihat link-nya lagi.",
                "Sampaikan lebih dulu apa untungnya: pembeli dari luar desa dan pesanan yang tercatat.",
              ],
            },
          },
        ]}
      />
    </div>
  );
}
