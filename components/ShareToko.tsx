"use client";

import { useId, useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { buildWaShareLink } from "@/lib/wa";
import { Modal } from "@/components/Modal";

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
  const titleId = useId();
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const getUrl = () => `${window.location.origin}/${slug}`;

  const handleCopy = async () => {
    const url = getUrl();

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link toko disalin.");
    } catch {
      setManualUrl(url);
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
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-colors active:scale-95"
      >
        <Share2 size={16} /> Bagikan ke WA
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold transition-colors active:scale-95"
      >
        <Copy size={16} /> Salin link
      </button>

      <Modal
        open={manualUrl !== null}
        onClose={() => setManualUrl(null)}
        labelledBy={titleId}
      >
        <h2 id={titleId} className="text-center text-2xl font-bold text-gray-900">
          Salin link toko
        </h2>
        <input
          readOnly
          autoFocus
          value={manualUrl ?? ""}
          aria-label="Link toko"
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-2xl bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 outline-none"
        />
        <button
          type="button"
          onClick={() => setManualUrl(null)}
          className="w-full rounded-2xl bg-gray-100 py-4 font-bold text-gray-900 hover:bg-gray-200"
        >
          Tutup
        </button>
      </Modal>
    </div>
  );
};

export default ShareToko;
