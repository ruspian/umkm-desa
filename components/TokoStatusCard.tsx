import { AlertTriangle, CalendarClock, Link2, PackageCheck } from "lucide-react";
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
        <div className="flex gap-4 items-start p-6 rounded-[2rem] bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900">
          <AlertTriangle className="text-red-600 shrink-0" />
          <div className="space-y-1">
            <p className="font-black text-red-700 dark:text-red-400">
              Masa aktif toko sudah habis
            </p>
            <p className="text-sm text-red-600/80 dark:text-red-300/80">
              Toko dan produkmu disembunyikan dari pembeli sampai diperpanjang.
            </p>
            {contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="inline-block mt-2 text-sm font-black text-red-700 dark:text-red-300 underline"
              >
                Hubungi admin untuk perpanjang
              </Link>
            )}
          </div>
        </div>
      )}

      {endingSoon && (
        <div className="flex gap-4 items-start p-6 rounded-[2rem] bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900">
          <CalendarClock className="text-amber-600 shrink-0" />
          <div className="space-y-1">
            <p className="font-black text-amber-700 dark:text-amber-400">
              Masa aktif tinggal {left} hari
            </p>
            {contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="inline-block text-sm font-black text-amber-700 dark:text-amber-300 underline"
              >
                Hubungi admin untuk perpanjang
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-6 rounded-[2rem] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-3">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
            <Link2 size={14} /> Link tokomu
          </p>
          <p className="font-black text-lg text-gray-900 dark:text-white break-all">
            /{slug}
          </p>
          {isVerified && !expired ? (
            <ShareToko slug={slug} name={name} />
          ) : (
            <p className="text-sm text-gray-500">
              Link bisa dibagikan setelah toko diverifikasi dan masih aktif.
            </p>
          )}
        </div>

        <div className="p-6 rounded-[2rem] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
              <CalendarClock size={14} /> Masa aktif
            </p>
            <p className="font-black text-gray-900 dark:text-white mt-1">
              {activeUntil
                ? expired
                  ? "Sudah habis"
                  : `Sampai ${formatDateDisplay(activeUntil.toISOString())}`
                : "Tanpa batas waktu"}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
              <PackageCheck size={14} /> Kuota produk
            </p>
            <p
              className={`font-black mt-1 ${limitReached ? "text-red-600" : "text-gray-900 dark:text-white"}`}
            >
              {productLimit === null
                ? `${productCount} produk (tanpa batas)`
                : `${productCount} / ${productLimit} produk`}
            </p>
            {limitReached && contactHref && (
              <Link
                href={contactHref}
                target="_blank"
                className="text-xs font-black text-orange-600 underline"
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
