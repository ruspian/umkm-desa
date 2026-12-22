"use client";

import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { buildWaShareLink } from "@/lib/wa";

// Alamat toko dibuat saat tombol ditekan (bukan saat render), jadi aman dari
// ketidakcocokan hidrasi dan selalu memakai domain yang sedang dipakai.
const ShareToko = ({
  slug,
  name,
  className = "",
}: {
  slug: string;
  name: string;
  className?: string;
}) => {
  const getUrl = () => `${window.location.origin}/${slug}`;

  const handleCopy = async () => {
    const url = getUrl();

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link toko disalin.");
    } catch {
      window.prompt("Salin link toko ini:", url);
    }
  };

  const handleShareWa = () => {
    const message = `Yuk belanja di ${name}! Lihat produknya di sini: ${getUrl()}`;
    window.open(buildWaShareLink(message), "_blank", "noopener,noreferrer");
  };

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <button
        type="button"
        onClick={handleShareWa}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-black transition-colors active:scale-95"
      >
        <Share2 size={16} /> Bagikan ke WA
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-black transition-colors active:scale-95"
      >
        <Copy size={16} /> Salin link
      </button>
    </div>
  );
};

export default ShareToko;
