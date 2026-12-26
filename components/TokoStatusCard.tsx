import {
  AlertTriangle,
  CalendarClock,
  Link2,
  PackageCheck,
  QrCode,
} from "lucide-react";
import Link from "next/link";
import ShareToko from "@/components/ShareToko";
import { formatDateDisplay } from "@/lib/formatDate";
import { daysLeft } from "@/lib/toko-status";
import { buildWaLink } from "@/lib/wa";

type TokoStatusCardProps = {
  slug: string;
  name: string;
  isVerified: boolean;
  activeUntil: Date | null;
  productCount: number;
  // null = tanpa batas
  productLimit: number | null;
  siteName: string;
  adminWa: string;
};

// Ringkasan status toko untuk penjual: link toko, masa aktif, dan kuota produk
const TokoStatusCard = ({
  slug,
  name,
  isVerified,
  activeUntil,
  productCount,
  productLimit,
  siteName,
  adminWa,
}: TokoStatusCardProps) => {
  const left = daysLeft(activeUntil);
  const expired = left !== null && left <= 0;
  const endingSoon = left !== null && left > 0 && left <= 7;
  const limitReached = productLimit !== null && productCount >= productLimit;

  const contactHref = adminWa
    ? buildWaLink(
        adminWa,
        `Halo Admin ${siteName}, saya pemilik toko ${name}. Saya ingin ${
          expired || endingSoon ? "memperpanjang masa aktif" : "menambah paket"
        } toko.`,
      )
    : null;

  return (
    <section className="space-y-4">
      {expired && (
        <div className="flex gap-4 items-start p-6 rounded-3xl bg-red-50 border border-red-100">
          <AlertTriangle className="text-red-600 shrink-0" />
          <div className="space-y-1">
            <p className="font-bold text-red-700">
              Masa aktif toko sudah habis
            </p>
            <p className="text-sm text-red-600/80">
              Toko dan produkmu disembunyikan dari pembeli sampai diperpanjang.
            </p>
            {contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="inline-block mt-2 text-sm font-bold text-red-700 underline"
              >
                Hubungi admin untuk perpanjang
              </Link>
            )}
          </div>
        </div>
      )}

      {endingSoon && (
        <div className="flex gap-4 items-start p-6 rounded-3xl bg-amber-50 border border-amber-100">
          <CalendarClock className="text-amber-600 shrink-0" />
          <div className="space-y-1">
            <p className="font-bold text-amber-700">
              Masa aktif tinggal {left} hari
            </p>
            {contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="inline-block text-sm font-bold text-amber-700 underline"
              >
                Hubungi admin untuk perpanjang
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div data-reveal className="lg:col-span-2 p-6 rounded-3xl bg-white space-y-3 pop-card">
          <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <Link2 size={14} /> Link tokomu
          </p>
          <p className="font-bold text-lg text-foreground break-all">
            /{slug}
          </p>
          {isVerified && !expired ? (
            <div className="space-y-3">
              <ShareToko slug={slug} name={name} />
              <Link
                href="/toko/promosi"
                className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 underline"
              >
                <QrCode size={16} /> Buat kartu QR untuk dicetak
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Link bisa dibagikan setelah toko diverifikasi dan masih aktif.
            </p>
          )}
        </div>

        <div data-reveal className="p-6 rounded-3xl bg-white space-y-4 pop-card">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <CalendarClock size={14} /> Masa aktif
            </p>
            <p className="font-bold text-foreground mt-1">
              {activeUntil
                ? expired
                  ? "Sudah habis"
                  : `Sampai ${formatDateDisplay(activeUntil.toISOString())}`
                : "Tanpa batas waktu"}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <PackageCheck size={14} /> Kuota produk
            </p>
            <p
              className={`font-bold mt-1 ${limitReached ?"text-red-600" : "text-foreground "}`}
            >
              {productLimit === null
                ? `${productCount} produk (tanpa batas)`
                : `${productCount} / ${productLimit} produk`}
            </p>
            {limitReached && contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="text-xs font-bold text-brand-600 underline"
              >
                Tambah kuota via admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TokoStatusCard;
